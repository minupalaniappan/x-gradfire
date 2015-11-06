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

def store_ge_progress(user_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT id, title, units_low, units_hi, ge_areas FROM courses 
      JOIN students_completed_courses ON courses.id = students_completed_courses.course_id 
      WHERE students_completed_courses.student_id = %s;""", (user_id,))

  conflicting_records = []
  area_totals = {area: 0 for area in chain.from_iterable(const.GE_AREAS_BY_CATEGORY.values())}

  for record in cur:
    _, title, units_lo, units_hi, ge_areas = record
    category_counts = {cat: 0 for cat in const.GE_CATEGORIES}

    for area in ge_areas:
      for category, cat_areas in const.GE_AREAS_BY_CATEGORY.items():
        if area in cat_areas:
          category_counts[category] += 1
    
    category_conflicts = list(cat for cat, count in category_counts.items() if count > 1)
    conflicting_records.append((category_conflicts, record))

    # Add units for non-conflicting categories
    for clean_category in set(const.GE_CATEGORIES) - set(category_conflicts):
      for area in ge_areas:
        if area in const.GE_AREAS_BY_CATEGORY[clean_category]:
          area_totals[area] += units_hi
  
  # Resolve category conflicts by adding units into area with minimum units completed
  for category_conflicts, record in conflicting_records:
    _, title, units_lo, units_hi, ge_areas = record
    for cat in category_conflicts:
      conflicting_areas = list(area for area in ge_areas if area in const.GE_AREAS_BY_CATEGORY[cat])
      min_area = min(conflicting_areas, key=lambda area: area_totals[area])
      area_totals[min_area] += units_hi

  for area, total in area_totals.items():
    try:
      query_and_commit("""
        INSERT INTO students_ge_progress (student_id, ge_area, units) VALUES (%s, %s, %s)
        """, (user_id, area, total))
    except psycopg2.InternalError as e:
      cursor = db_conn.cursor()
      cur.execute("""
        UPDATE students_ge_progress SET units = %s WHERE student_id = %s AND ge_area = %s
        """, (total, user_id, area))

def user_id_by_email(email):
  cur = db_conn.cursor()
  cur.execute('SELECT id FROM students WHERE email = %s', (email,))
  row = cur.fetchone()
  if row:
    return row[0]

def handle_transcript(user_id, transcript_text):
  term = None
  for line in transcript_text.split('\n'):
    line_split = line.split()
    if not line_split:
      continue

    if 'Quarter' in line_split and re.search('[0-9]{4}', line_split[-1]):
      # this line should follow format {{Season}} Quarter {{Year}}
      season = line_split[0].lower()
      year = line_split[2]
      term = Term(year, season)
      continue

    if line_split[0] not in const.SUBJECT_CODES_BY_NAME.values():
      continue

    subject, number = line_split[:2]
    title, grade = (' '.join(line_split[2:-1]), line_split[-1])
    
    if grade == 'NP' or grade == 'F':
      continue

    course = None
    try:
      course = next(get_courses(term_year=int(term.year), 
        term_month=int(term.session.value), 
        subject=subject, 
        number=number))
    except StopIteration as e:
      return

    student_course_pairing = {
      'student_id': int(user_id),
      'course_id': course['id']
    }

    query_and_commit("""INSERT INTO students_completed_courses (student_id, course_id) 
      SELECT %(student_id)s, %(course_id)s
      WHERE NOT EXISTS (
        SELECT 1 from students_completed_courses WHERE 
        student_id = %(student_id)s AND course_id = %(course_id)s);""",
        student_course_pairing)

    store_ge_progress(user_id)


