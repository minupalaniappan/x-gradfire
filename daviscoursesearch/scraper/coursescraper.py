from davislib import Registrar, Term
import daviscoursesearch.common.constants as const
import eventlet
import sys
import psycopg2
import logging
eventlet.monkey_patch(socket=True)

logger = logging.getLogger(__name__)
log_handler = logging.StreamHandler(sys.stderr)
log_formatter = logging.Formatter('%(asctime)s - %(levelname)s - %(message)s')
log_handler.setFormatter(log_formatter)
logger.addHandler(log_handler)
logger.setLevel(logging.DEBUG)

conn = psycopg2.connect("dbname=davis_course_search user=dcs")
cur = conn.cursor()

def get_instructor_id(instructor_name):
    cur.execute("""INSERT INTO instructors (name)
        SELECT %(name)s 
        WHERE
        NOT EXISTS (
            SELECT name FROM instructors WHERE name = %(name)s
        ) RETURNING id; """, {'name': instructor_name})
    
    inserted_instructor_row = cur.fetchone()
    if not inserted_instructor_row:
        # instructor already exists in table
        cur.execute("SELECT id FROM instructors WHERE name = %s", (instructor_name,))
        return cur.fetchone()[0]
    
    return inserted_instructor_row[0]

def insert_course(course):
    course_fields = {
        'term_year': course.term.year , 
        'term_month': course.term.session.value,
        'crn': course.crn,
        'subject': const.SUBJECT_CODES_BY_NAME[course.subject],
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
        course_fields['units_low'], course_fields['units_hi'] = course.units
    else:
        course_fields['units_low'] = course_fields['units_hi'] = course.units

    course_fields['instructor_id'] = get_instructor_id(course.instructor)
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
        SELECT %(term_year)s,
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
        %(prerequesites)s
        WHERE NOT EXISTS (
            SELECT 1 FROM courses WHERE 
                term_year = %(term_year)s AND term_month = %(term_month)s AND crn = %(crn)s
        );""", course_fields)

    conn.commit()

def scrape_course_detail(term, start_subject=None):
    r = Registrar()    
    for subject in const.SUBJECTS:
        if start_subject and subject < start_subject:
            continue
        crns = None
        while crns == None:
            with eventlet.Timeout(const.QUERY_TIMEOUT, False):
                logger.info('listing crns for subject {}'.format(subject))
                crns = r.course_query(term, subject=subject)
            if crns == None:
                logger.warn('timeout listing crns for {}'.format(crns))

        for crn in crns:
            course_detail = None
            logline = 'term: {}, crn: {}'.format(term, crn)

            while course_detail == None:
                with eventlet.Timeout(const.QUERY_TIMEOUT, False):
                    course_detail = r.course_detail(term, crn)
                if course_detail == None:
                    logger.warn('timeout querying course detail {}'.format(logline))

            logger.info(logline)
            try:
                insert_course(course_detail)
            except Exception as e:
                logger.exception('exception inserting course {}'.format(course_detail))

def main():
    try:
        start_subject = sys.argv[1]
    except IndexError:
        start_subject = None
    
    scrape_course_detail(Term(2015, 'fall'), start_subject)

if __name__ == "__main__":
    main()