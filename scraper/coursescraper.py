from davislib import Registrar, Term
from constants import SUBJECTS, SUBJECT_CODES_BY_NAME
import sys
import psycopg2
import logging
logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)
logger.addHandler(logging.StreamHandler(sys.stderr))
conn = psycopg2.connect("dbname=davis_course_search user=dcs")
cur = conn.cursor()

def get_instructor_id(instructor_name):
    cur.execute("""INSERT INTO instructors (name)
        SELECT %(name)s 
        WHERE
        NOT EXISTS (
            SELECT name FROM instructors WHERE name = %(name)s
        ) RETURNING id; """, {'name': instructor_name})
    
    new_instructor_row = cur.fetchone()
    if not new_instructor_row:
        # Fetch existing instructor row
        cur.execute("SELECT id FROM instructors WHERE name = %s", (instructor_name,))
        return cur.fetchone()[0]
    
    return new_instructor_row[0]

def insert_course(course):
    query_fields = {
        'term_year': course.term.year , 
        'term_month': course.term.session.value,
        'crn': course.crn ,
        'subject': SUBJECT_CODES_BY_NAME[course.subject],
        'max_enrollment': course.max_enrollment,
        'number': course.number,
        'title': course.title,
        'available_seats' : course.available_seats,
        'description': course.description,
        'section': course.section ,
        'drop_time': course.drop_time,
        'prerequesites': ''
    }
    
    if isinstance(course.units, tuple):
        query_fields['units_low'], query_fields['units_hi'] = course.units
    else:
        query_fields['units_low'] = query_fields['units_hi'] = course.units

    query_fields['instructor_id'] = get_instructor_id(course.instructor)
    db_result = cur.execute("""INSERT INTO courses 
        (term_year,
        term_month,
        crn,
        units_low,
        units_hi,
        subject,
        max_enrollment,
        number,
        title,
        available_seats,
        instructor_id,
        description,
        section,
        drop_time,
        prerequesites) 
        VALUES (%(term_year)s,
        %(term_month)s,
        %(crn)s,
        %(units_low)s,
        %(units_hi)s,
        %(subject)s,
        %(max_enrollment)s,
        %(number)s,
        %(title)s,
        %(available_seats)s,
        %(instructor_id)s,
        %(description)s,
        %(section)s,
        %(drop_time)s,
        %(prerequesites)s);
        """, query_fields)

    conn.commit()

def scrape_course_detail(term, start_subject=None):
    r = Registrar()    

    for subject in SUBJECTS:
        if start_subject and subject < start_subject:
            continue

        crns = r.course_query(term, subject=subject)
        logger.debug('query subject {}'.format(subject))
        for crn in crns:
            course_detail = r.course_detail(term, crn)
            logger.debug('term: {}, crn: {}'.format(term, crn))
            insert_course(course_detail)


def main():
    try:
        start_subject = sys.argv[1]
    except IndexError:
        start_subject = None
    
    scrape_course_detail(Term(2015, 'fall'), start_subject)

if __name__ == "__main__":
    main()