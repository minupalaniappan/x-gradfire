from .db_utils import conn as db_conn
from ...common.tokenizer import tokenize
from ..models.models import CourseQuery, PersonalizedFilters, TokenQueries, filter_queries_by_name, personalized_filters_by_name
from ...common import config
from ...common import constants as const
from datetime import datetime
from itertools import groupby, chain
import json
import logging
import os
import re
import psycopg2

logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

log_file = os.path.join(config.logging_dir, 'query.log')
log_handler = logging.FileHandler(log_file)
logger.addHandler(log_handler)

def units_for_course(subject, number):
  """
  Returns unit range: (low, hi)
  """
  cur = db_conn.cursor()
  cur.execute("""SELECT units_low, units_hi FROM courses WHERE subject = %s AND number = %s
    ORDER BY term_year DESC, term_month DESC LIMIT 1""", (subject, number))
  row = cur.fetchone()
  if row:
    return tuple([float(units) for units in row])
  else:
    return None

def courses_for_number_range(subject, number_range):
  cur = db_conn.cursor()

  cur.execute("""SELECT DISTINCT number FROM courses
    WHERE subject = %s and
      substring(number, 0, 4)::integer <@ int4range(%s, %s)
  """, (subject, int(number_range[0]), int(number_range[1])))
  return [(subject, number) for number in cur.fetchall()]

def units_for_course_range(subject, course_range):
  cur = db_conn.cursor()
  cur.execute("""SELECT min(units_low), max(units_hi) FROM courses
    WHERE subject = %s and substring(number, 0, 4)::integer <@ int4range(%s, %s)""",
    (subject, *course_range))
  try:
    return tuple([float(units) for units in cur.fetchone()])
  except TypeError:
    return None

def correct_available_seats(available_seats, waitlist_length):
  if waitlist_length and waitlist_length > 0 and available_seats > 0:
    available_seats = available_seats - waitlist_length
    if available_seats < 0:
      available_seats = 0

  return available_seats

def sections_for_query(query, *args, **kwargs):
  cur = db_conn.cursor()
  try:
    cur.execute(query, *args, **kwargs)
  except psycopg2.InternalError as e:
    db_conn.rollback()
    cur.execute(query, *args, **kwargs)

  columns = [column[0] for column in cur.description]
  sections = [{columns[i]: record[i] for i in range(0, len(columns))} for record in cur.fetchall()]

  return sections

def course_query(query, *args, **kwargs):
  sections = sections_for_query(query, *args, **kwargs)

  sections_by_course = groupby(sections, lambda section: (section['subject'], section['number'], section['title']))
  courses = list()
  for course, sections in sections_by_course:
    course = {
      'sections': []
    }
    first_section = next(sections)
    for column, value in first_section.items():
      course[column] = value
    # TODO create explicit mappings of course  cols / sectin colds
    # or maybe this hints courses should be split into 2 tables, courses and sections

    del course['instructor_id']
    del course['available_seats']
    del course['max_enrollment']
    del course['crn']

    for section in chain((first_section,), sections):
      section['instructor'] = get_instructor_by_id(section['instructor_id'])
      section['available_seats'] = correct_available_seats(section['available_seats'], section['waitlist_length'])
      course['sections'].append(section)

    try:
      course['total_available_seats'] = correct_available_seats(
        course['total_available_seats'],
        course['total_waitlist_length'])
    except KeyError:
      pass

    courses.append(course)

  return courses

def get_instructor_by_id(id):
  cur = db_conn.cursor()
  cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
  try:
    return cur.fetchone()[0]
  except TypeError:
    return None

def get_course_detail(term_year, term_month, subject, number, title=None):
  detail_query = CourseQuery(where_conditions=[('term_year = %s', term_year),
    ('term_month = %s', term_month),
    ('subject = %s', subject),
    ('number = %s', number)],
    joins=[('JOIN', 'meetings ON meetings.course_id = courses.id')],
    group_by=('courses.id',))

  detail_query.fields += ("""array_to_json(array_agg(row(to_char(meetings.start_time, 'FMHH:MI AM'), to_char(meetings.end_time, 'FMHH:MI AM'), meetings.location,
    meetings.monday, meetings.tuesday, meetings.wednesday, meetings.thursday, meetings.friday,
    meetings.saturday))) meetings""",)

  course = course_query(*detail_query.sql_and_values())[0]
  days = ['M', 'T', 'W', 'R', 'F', 'S']
  for section in course['sections']:
    section['meetings'] = [
      [value for key, value in sorted(meeting.items(), key=lambda tpl: tpl[0])]
      for meeting in section['meetings']] # strips dummy column names ('f1', 'f2', ...) while preserving column order.

    section['meetings'] = [
      {'start_time': meeting[0],
       'end_time': meeting[1],
       'location': meeting[2],
       'days': [days[idx] for idx in range(6) if meeting[idx + 3]]
      }
      for meeting in section['meetings']
    ]

  return course

def get_courses(**filters):
  query = "SELECT * FROM courses"

  if filters:
    query += " WHERE "
    comparisons = list()

    for column, value in filters.items():
      cmpr = "{0} = %({0})s".format(column)
      comparisons.append(cmpr)

    query += ' AND '.join(comparisons) + ';'

  yield from course_query(query, filters)

def _course_query_for_search_query(search_query, tokens):
  """
  Returns CourseQuery object with conditions based on tokens
  matched in query and fulltext matches (subject, instructor todo, title todo, description todo)
  """
  query = CourseQuery()

  for token in tokens:
    query = query.merge(TokenQueries.query_for_token(token))
  if not any(token.type == 'subject_code' for token in tokens):
    subject_candidates = subject_candidates_for_query(search_query, tokens)
    if subject_candidates:
      subject_values = ','.join([str((idx, subject)) for subject, idx in enumerate(subject_candidates)])
      query = query.merge(CourseQuery(
        joins=[('join', '(values {0}) as subjects (subject, subject_rank) on subjects.subject = courses.subject'.format(subject_values))],
        order_by=['subjects.subject_rank']))
    else:
      query.order_by += ('subject',)

  query.order_by += ('number',)
  print(query.sql_and_values())
  return query

def _sql_ordering_for_tokens(tokens):
  return ('courses.subject', 'courses.number')

def _course_query_for_filters(filters):
  query = CourseQuery()
  for fltr, value in filters.items():
    try:
      query = query.merge(filter_queries_by_name[fltr](value))
    except KeyError:
      pass
  return query

# def _requirement_filter/

def _course_query_for_personalized_filters(filters, user_meta):
  query = CourseQuery()
  for fltr, value in filters.items():
    try:
      query = query.merge(personalized_filters_by_name[fltr](user_meta))
    except KeyError:
      pass

  return query

def _log_search_query(query, tokens):
  timestamp = datetime.now().strftime('%m/%d/%Y:%H:%M:%S')
  log_info = {
    'timestamp': timestamp,
    'query': query,
    'tokens': [
      {'type': token.type,
       'keywords': token.keywords,
       'value': token.normalized_value
      } for token in tokens
    ]
  }
  logger.debug(json.dumps(log_info))

def course_numbers_for_subject(subject, min_number=None, max_number=None):
  cur = db_conn.cursor()
  query = "SELECT DISTINCT(number) FROM courses WHERE subject = %s"
  if min_number:
    query += " AND substring(number, 0, 4)::integer => %s"
  if max_number:
    query += " AND substring(number, 0, 4)::integer <= %s"

  cur.execute(query, (subject, min_number, max_number))
  return [row[0] for row in cur.fetchall()]

def subject_candidates_for_query(query, tokens):
  matched_keywords = list(chain(*[token.keywords for token in tokens]))
  unmatched_keywords = [kw for kw in query.split() if kw not in matched_keywords]
  cur = db_conn.cursor()
  subject_candidate_sets = list()
  candidate_tsquery = ' | '.join(unmatched_keywords)
  for idx in range(0, len(unmatched_keywords)):
    cur.execute("""SELECT code, ts_rank_cd(tsv, query, 1) rnk FROM subjects, to_tsquery('english', %s) query
      ORDER BY rnk desc""", (candidate_tsquery,))

    subject_rankings = cur.fetchall()
    subject_candidates = [code for code, rank in subject_rankings if rank > 0]
    if subject_candidates:
      subject_candidate_sets.append(subject_candidates)

    candidate_tsquery = '{} & {}'.format(' | '.join(unmatched_keywords[:idx + 1]), ' | '.join(unmatched_keywords[idx + 1:]))
  if subject_candidate_sets:
    return min(subject_candidate_sets, key=lambda candidates: len(candidates))
  else:
    return []

def courses_and_sections_for_search(request_args, user_meta, page=1):
  query = request_args.get('q', '')
  tokens = tokenize(query)

  _log_search_query(query, tokens)

  keyword_sql_query = _course_query_for_search_query(query, tokens)

  filter_sql_query = _course_query_for_filters(request_args)
  personalized_filter_query = _course_query_for_personalized_filters(request_args, user_meta)
  if all(query == CourseQuery() for query in [keyword_sql_query, filter_sql_query, personalized_filter_query]):
    return []

  sql_query = personalized_filter_query.merge(filter_sql_query).merge(keyword_sql_query)
  sql_query.fields += ('total_max_enrollment', 'total_available_seats', 'total_waitlist_length')
  sql_query.joins += (
    ('JOIN', """(SELECT subject, number, min(term_year) term_year, min(term_month) term_month,
      SUM(max_enrollment) total_max_enrollment,
      SUM(waitlist_length) total_waitlist_length,
      SUM(available_seats) total_available_seats
    FROM courses WHERE term_year = %s and term_month = %s GROUP BY subject, number) course_agg
    ON course_agg.subject = courses.subject
    AND course_agg.number = courses.number
      AND course_agg.term_year = courses.term_year
      AND course_agg.term_month = courses.term_month""", request_args['term_year'], request_args['term_month']),)

  if user_meta:
    sql_query.fields += ('(mrc.is_hard_requirement = false) student_major_option', '(mrc.is_hard_requirement = true) student_major_hard_req', '(sgp.ge_area IS NOT NULL) student_unsatisfied_ge')
    sql_query.joins += (
      ('JOIN', """students ON students.id = %s""", user_meta['id']),
      ('LEFT JOIN', """majors_required_courses mrc ON
        ARRAY[mrc.major_id] <@ students.major_ids AND
        courses.subject = mrc.subject AND
        courses.number = mrc.number""",),
      ('LEFT JOIN', """students_ge_progress sgp ON sgp.student_id = %s
        AND sgp.is_complete = false
        AND courses.ge_areas @> ARRAY[sgp.ge_area]::text[]""", user_meta['id']),)

  courses_and_sections = course_query(*sql_query.sql_and_values())
  return courses_and_sections

def match_course_number(text):
  matches = re.search(r'([0-9]{1,3})([A-Za-z]{1,2})?', text)

  if matches:
      number, letters = matches.groups()

      if not letters:
          letters = ''

      if int(number) < 100 and len(number) < 3:
          number = ''.join(['0' for i in range(3 - len(number))]) + number

      return (number + letters, matches.end(matches.lastindex))

  return (None, -1)

def courses_from_text(text):
  courses = list()
  offset = 0
  subject = None
  while offset != -1:
    normalized_subject_codes_by_name = {k.lower(): v for k, v in const.SUBJECT_CODES_BY_NAME.items()}
    text = text.replace('-', ' ')
    course_number, offset = match_course_number(text)
    matched_keywords = list()
    exact_match_candidate = None
    for keyword in text[:offset].split()[::-1]:
      # Strip non-alphanumeric
      keyword = re.sub(r'[^\'A-Za-z0-9 ]', '', keyword)
      keyword = keyword.lower()
      if matched_keywords and matched_keywords[-1] == keyword:
        continue

      if keyword.upper() in const.SUBJECTS:
        exact_match_candidate = keyword
      try:
        matched_subjects = const.SUBJECTS_BY_KEYWORD[keyword]
        matched_keywords.insert(0, keyword)

        try: # attempt exact match
          exact_match_candidate = normalized_subject_codes_by_name[' '.join(matched_keywords)]
        except KeyError:
          exact_match_candidate = None
          subject_sets = list()
          for keyword in matched_keywords:
            subject_sets.append(set(const.SUBJECTS_BY_KEYWORD[keyword]))

          intersection = subject_sets[0]
          for set_ in subject_sets[1:]:
            intersection = intersection & set_
          if len(intersection) == 1:
            subject = next(iter(intersection))
            break
      except KeyError:
        if exact_match_candidate and keyword not in const.CONJUNCTIONS:
          subject = exact_match_candidate
          break

    if exact_match_candidate and keyword not in const.CONJUNCTIONS:
        subject = exact_match_candidate
    if course_number and subject:
      courses.append((subject.upper(), course_number))
    text = text[offset:]
  return courses
