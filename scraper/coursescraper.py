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
        'instructor_id': 0,
        'description': course.description,
        'section': course.section ,
        'drop_time': course.drop_time,
        'prerequesites': ''
    }
    
    if isinstance(course.units, tuple):
        query_fields['units_low'], query_fields['units_hi'] = course.units
    else:
        query_fields['units_low'] = query_fields['units_hi'] = course.units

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

    import pdb;pdb.set_trace()

def scrape_course_detail(term):
    r = Registrar()    

    for subject in SUBJECTS:
        crns = r.course_query(term, subject=subject)
        logger.debug('query subject {}'.format(subject))
        for crn in crns:
            course_detail = r.course_detail(term, crn)
            logger.debug('term: {}, crn: {}'.format(term, crn))
            insert_course(course_detail)


def main():
    scrape_course_detail(Term(2015, 'fall'))

if __name__ == "__main__":
    main()