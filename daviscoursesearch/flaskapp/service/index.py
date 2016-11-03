from ...common.constants import SUBJECTS_BY_KEYWORD
from ..utils.db_utils import conn
from ..utils import redis_lru, departments, course_utils as course
from ...common.constants import CURRENT_TERM
import psycopg2

@redis_lru()
def subjects_and_top_classes():
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("""SELECT courses.subject code, subjects.name subject_name, array_agg(number ORDER BY max_enrollment DESC NULLS LAST)
        FROM courses
        JOIN subjects ON subjects.code = courses.subject AND subjects.is_undergraduate
        WHERE term_year >= %s AND term_month >= %s
        AND substring(number, 0, 4)::integer < 200
        GROUP BY courses.subject, subjects.name
        """, CURRENT_TERM)

    return cur.fetchall()
