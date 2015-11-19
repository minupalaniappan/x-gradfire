import re
import psycopg2
from ...common import constants as const
from davislib import Term
from .db_utils import query_and_commit, conn as db_conn
from .course_utils import get_courses
from itertools import chain

def user_meta_by_id(user_id):
  cur = db_conn.cursor()
  cur.execute("SELECT email, major_id from STUDENTS WHERE id = %s", (user_id,))
  row = cur.fetchone()
  return { 'id': user_id,
           'email': row[0],
           'major_id': row[1] }

def major_id_for_student_id(user_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT major_id FROM students WHERE id = %s""", (user_id,))
  return cur.fetchone()[0]

def units_completed_by_ge_area(user_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT ge_area, units FROM students_ge_progress
    WHERE student_id = %s""", (user_id,))
  area_totals = {area: 0 for area in chain.from_iterable(const.GE_AREAS_BY_CATEGORY.values())}
  for record in cur:
    area, total = record
    area_totals[area] = total

  return area_totals

def _ge_completion_initial_sum(course_completion_records):
  """
  Returns tuple (
    area_totals: {'area': count, ...},
    conflicting_records: [(category_conflicts, record), ...]
    )

  by summing GE completion by category and noting conflicts:
    where one course satisfies two GE areas,
    both of which are of the same GE category.
  """
  conflicting_records = []
  area_totals = {area: 0 for area in const.GE_AREAS}

  for record in course_completion_records:
    _, __, ___, units_hi, ge_areas = record
    category_counts = {cat: 0 for cat in const.GE_CATEGORIES}

    for area in ge_areas:
      for category, cat_areas in const.GE_AREAS_BY_CATEGORY.items():
        if area in cat_areas:
          category_counts[category] += 1

    # Domestic Diversity credit counts for both itself and ACGH...
    if 'Domestic Diversity' in ge_areas and 'American Cultures, Governance & History' in ge_areas:
      category_counts['Core Literacies'] -= 1

    category_conflicts = [cat for cat, count in category_counts.items() if count > 1]
    if category_conflicts:
      conflicting_records.append((category_conflicts, record))

    # Add units for non-conflicting categories
    if 'Domestic Diversity' in ge_areas and 'American Cultures, Governance & History' not in ge_areas:
      area_totals['American Cultures, Governance & History'] += units_hi

    for clean_category in set(const.GE_CATEGORIES) - set(category_conflicts):
      for area in ge_areas:
        if area in const.GE_AREAS_BY_CATEGORY[clean_category]:
          area_totals[area] += units_hi

  return (area_totals, conflicting_records)

def _ge_completion_resolve_conflicts(area_totals, conflicting_records):
  for category_conflicts, record in conflicting_records:
    _, __, ___, units_hi, ge_areas = record
    for cat in category_conflicts:
      conflicting_areas = list(area for area in ge_areas if area in const.GE_AREAS_BY_CATEGORY[cat])
      min_area = min(conflicting_areas, key=lambda area: area_totals[area])
      area_totals[min_area] += units_hi

  return area_totals

def store_ge_progress(user_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT id, title, units_low, units_hi, ge_areas FROM courses
      JOIN students_completed_courses ON courses.id = students_completed_courses.course_id
      WHERE students_completed_courses.student_id = %s;""", (user_id,))

  area_totals, conflicting_records = _ge_completion_initial_sum(cur.fetchall())
  # Resolve category conflicts by adding units into area with minimum units completed
  _ge_completion_resolve_conflicts(area_totals, conflicting_records)
  for area, unit_total in area_totals.items():
    try:
      query_and_commit("""
        INSERT INTO students_ge_progress (student_id, ge_area, units) VALUES (%s, %s, %s)
        """, (user_id, area, unit_total))
    except psycopg2.IntegrityError as e:
      # GE Progress already stored; continue...
      continue

def user_id_by_email(email):
  cur = db_conn.cursor()
  cur.execute('SELECT id FROM students WHERE email = %s', (email,))
  row = cur.fetchone()
  if row:
    return row[0]

def _parse_transcript_line(line):
  """
  Parses provided line and returns either:
    Term object parsed from a quarter header line
    or
    4-tuple (subject, number, title, grade) parsed from a course completion line
  """
  line_split = line.split()
  if not line_split:
    return

  if 'Quarter' in line_split and re.search('[0-9]{4}', line_split[-1]):
    # this line should follow format {{Season}} Quarter {{Year}}
    season = line_split[0].lower()
    year = line_split[2]
    term = Term(year, season)
    return term

  if line_split[0] not in const.SUBJECT_CODES_BY_NAME.values():
    return

  subject, number = line_split[:2]
  title, grade = (' '.join(line_split[2:-1]), line_split[-1])

  return (subject, number, title, grade)

def _completed_course_ids_for_transcript(transcript_text):
  term = None
  completed_course_ids = list()
  for line in transcript_text.split('\n'):
    parsed_line = _parse_transcript_line(line)
    subject = number = title = grade = None
    try:
      subject, number, title, grade = parsed_line
    except TypeError:
      if isinstance(parsed_line, Term):
        term = parsed_line
      continue
    if grade == 'NP' or grade == 'F': # Don't store non-complete courses
      continue

    course = None
    try:
      course = next(get_courses(term_year=int(term.year),
        term_month=int(term.session.value),
        subject=subject,
        number=number))
    except AttributeError as e:
      import ipdb; ipdb.set_trace()
      # Term not parsed yet
      continue
    except StopIteration as e:
      import ipdb; ipdb.set_trace()
      return

    completed_course_ids.append(course['id'])

  return completed_course_ids

def handle_transcript(user_id, transcript_text):
  completed_course_ids = _completed_course_ids_for_transcript(transcript_text)
  print(completed_course_ids)
  for course_id in completed_course_ids:
    try:
      query_and_commit("""INSERT INTO students_completed_courses
        (student_id, course_id)
        VALUES (%s, %s)""", (user_id, course_id))
    except psycopg2.IntegrityError:
      # Course completion already stored; move along
      pass

  store_ge_progress(user_id)


