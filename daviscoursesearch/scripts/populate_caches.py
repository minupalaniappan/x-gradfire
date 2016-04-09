from ..common import environment
from ..common.constants import CURRENT_TERM
from ..flaskapp.utils.utils import previous_term, next_term
from ..flaskapp.utils.db_utils import conn
from ..flaskapp.utils.search_utils import instructors_for_query, courses_and_sections_for_search
from itertools import chain

def populate_instructor_query_cache():
    cur = conn.cursor()
    cur.execute("""SELECT name FROM instructors
        JOIN courses ON courses.instructor_id = instructors.id
            AND term_year = %s AND term_month = %s
        GROUP BY name""", CURRENT_TERM)
    names = cur.fetchall()
    for name in names:
        name = name[0].lower()
        print(name)
        instructors_for_query(name, CURRENT_TERM) # full name
        instructors_for_query(name.split()[-1], CURRENT_TERM) # last name

def populate_course_query_cache():
    cur = conn.cursor()
    cur.execute("""SELECT lower(subject), lower(number) FROM courses
        WHERE term_year = %s and
         term_month = %s
        GROUP BY subject, number""", CURRENT_TERM)
    courses = cur.fetchall()
    for subject, number in courses:
        courses_and_sections_for_search({'q': '{}+{}'.format(subject, number)}, None, None)
        courses_and_sections_for_search({'q': '{}{}'.format(subject, number)}, None, None)


def populate_caches():
    populate_instructor_query_cache()
    populate_course_query_cache()

if __name__ == '__main__':
    populate_caches()