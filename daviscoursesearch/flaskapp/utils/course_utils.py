from .db_utils import conn as db_conn
from ...common.tokenizer import tokenize
from ..models.models import CourseQuery, RequirementFilters, QueryConditions, filter_conditions_by_name, requirement_filters_by_name
from ...common import config
from ...common import constants as const
from datetime import datetime
from itertools import groupby, chain
import json
import logging
import os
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
  return tuple([float(units) for units in cur.fetchone()])

def course_query(query, *args, **kwargs):
  cur = db_conn.cursor()
  try:
    cur.execute(query, *args, **kwargs)
  except psycopg2.InternalError as e:
    db_conn.rollback()
    cur.execute(query, *args, **kwargs)

  columns = [column[0] for column in cur.description]

  records = [{columns[i]: record[i] for i in range(0, len(columns))} for record in cur.fetchall()]

  sections_by_course = groupby(records, lambda section: (section['subject'], section['number'], section['title']))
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
      section_detail = {
        'instructor': get_instructor_by_id(section['instructor_id']),
        'available_seats': section['available_seats'],
        'max_enrollment': section['max_enrollment']
      }
      # TODO cache this to reduce # queries
      course['sections'].append(section_detail)
    courses.append(course)

  return courses

def get_instructor_by_id(id):
  cur = db_conn.cursor()
  cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
  return cur.fetchone()[0]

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

def _sql_conditions_for_tokens(tokens):
  """
  CRN and no other tokens, assume term year/month are latest available.
  """
  conditions = []

  for token in tokens:
    conditions.append(QueryConditions.condition_for_token(token))

  return conditions

def _sql_ordering_for_tokens(tokens):
  return ('courses.subject', 'courses.number')

def _sql_conditions_for_filters(filters):
  conditions = []
  for fltr, value in filters.items():
    try:
      cnd = filter_conditions_by_name[fltr](value)
      conditions.append(cnd)
    except KeyError:
      pass
  return conditions

# def _requirement_filter/

def _sql_query_for_requirement_filter(filters, user_meta):
  for fltr, value in filters.items():
    try:
      query = requirement_filters_by_name[fltr](user_meta)
      return query
    except KeyError:
      pass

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

def courses_and_sections_for_search(request_args, user_meta, page=1):
  query = request_args.get('q', '')
  tokens = tokenize(query)
  _log_search_query(query, tokens)

  query_sql_conditions = _sql_conditions_for_tokens(tokens)
  query_sql_ordering = _sql_ordering_for_tokens(tokens)

  keyword_sql_query = CourseQuery(where_conditions=query_sql_conditions,
    order_by=query_sql_ordering)

  filter_sql_conditions = _sql_conditions_for_filters(request_args)
  filter_requirement_query = _sql_query_for_requirement_filter(request_args, user_meta)
  filter_sql_query = CourseQuery(where_conditions=filter_sql_conditions)
  if filter_requirement_query:
    filter_sql_query = filter_requirement_query.merge(filter_sql_query)

  sql_query = filter_sql_query.merge(keyword_sql_query)
  sql_query.limit = const.COURSES_PER_PAGE
  sql_query.offset = const.COURSES_PER_PAGE * (page - 1)
  sql_query.joins += (("""(SELECT subject, number, min(term_year) term_year, min(term_month) term_month,
      SUM(max_enrollment) total_max_enrollment, SUM(available_seats) total_available_seats
    FROM courses WHERE term_year = %s and term_month = %s GROUP BY subject, number) course_agg
    ON course_agg.subject = courses.subject
    AND course_agg.number = courses.number
      AND course_agg.term_year = courses.term_year
      AND course_agg.term_month = courses.term_month""", request_args['term_year'], request_args['term_month']),)
  courses_and_sections = course_query(*sql_query.sql_and_values())

  return courses_and_sections