import re
from ...common import constants as const
from davislib import Term
from ..models.interface import dbi
from itertools import chain

def units_completed_by_ge_area(user_id):
  dbi.cur.execute("""SELECT id, units_low, units_hi, ge_areas FROM courses 
      JOIN students_completed_courses ON courses.id = students_completed_courses.course_id 
      WHERE students_completed_courses.student_id = %s;""", user_id)

  conflicting_records = []
  area_totals = {area: 0 for area in chain.from_iterable(const.GE_AREAS_BY_CATEGORY.values())}

  for record in dbi.cur:
    units_lo, units_hi, ge_areas = record
    category_counts = {cat: 0 for cat in const.GE_CATEGORIES}

    record_area_credits = {area: 0 for area in area_totals.keys()}
    for area in ge_areas:
      for category, cat_areas in const.GE_AREAS_BY_CATEGORY.items():
        if area in cat_areas:
          category_counts[category] += 1
    
    if any(c > 0 for c in category_counts):
      conflicting_records.append(record)
    else:
      for area, total in record_area_totals.items():
        area_totals[area] += total


  import ipdb; ipdb.set_trace()


def user_id_by_email(email):
  dbi.cur.execute('SELECT id FROM students WHERE email = %s', (email,))
  row = dbi.cur.fetchone()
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
    course = None
    try:
      course = next(dbi.get_courses(term_year=int(term.year), 
        term_month=int(term.session.value), 
        subject=subject, 
        number=number))
    except StopIteration as e:
      return

    student_course_pairing = {
      'student_id': int(user_id),
      'course_id': course['id']
    }

    dbi.query_and_commit("""INSERT INTO students_completed_courses (student_id, course_id) 
      SELECT %(student_id)s, %(course_id)s
      WHERE NOT EXISTS (
        SELECT 1 from students_completed_courses WHERE 
        student_id = %(student_id)s AND course_id = %(course_id)s);""",
        student_course_pairing)

