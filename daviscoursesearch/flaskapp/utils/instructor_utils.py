from ...common.constants import VALID_SESSIONS
from .db_utils import conn as db_conn
from .utils import unique_everseen
from itertools import groupby

def instructor_name_for_id(id):
  cur = db_conn.cursor()
  cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
  try:
    return cur.fetchone()[0]
  except TypeError:
    return 'TBA'

from .course_utils import get_courses_by_instructor_id
def courses_taught_by_term(instructor_id):
	courses = get_courses_by_instructor_id(instructor_id)
	courses = sorted(courses, key=lambda course: (course['term_year'], course['term_month']))
	courses_by_term = groupby(courses, lambda course: (course['term_year'], course['term_month']))
	courses_by_term = map(lambda course_by_term: (course_by_term[0], list(course_by_term[1])), courses_by_term)
	courses_by_term_dedupe = list()
	for term, courses in courses_by_term:
		courses = list(unique_everseen(courses, key=lambda course: (course['subject'], course['number'])))
		courses_by_term_dedupe.append((term, courses))

	return sorted(courses_by_term_dedupe, key=lambda course_by_term: course_by_term[0], reverse=True)

def most_taught_subject(instructor_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT subject FROM courses
    WHERE instructor_id = %s
    GROUP BY subject
    ORDER BY COUNT(subject) DESC
    LIMIT 1""", (instructor_id,))

  return cur.fetchone()[0]

def teaching_since(instructor_id):
  cur = db_conn.cursor()
  cur.execute("""SELECT term_year, term_month FROM courses
    WHERE instructor_id = %s
    ORDER BY term_year, term_month LIMIT 1""", (instructor_id,))

  return cur.fetchone()
