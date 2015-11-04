from davislib import Registrar, Sisweb, Term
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

def insert_meetings_for_course(course_id, meetings):
    for meeting in meetings:
        meeting_values = dict()

        try:
            start, end = meeting['hours'].split(' - ')
        except ValueError:
            start = end = None

        meeting_values['course_id'] = course_id
        meeting_values['location'] = meeting['location']
        meeting_values['start_time'] = start
        meeting_values['end_time'] = end

        try:
            meeting_day_chars = set(meeting['days'])
            valid_day_chars = set(const.MEETING_DAYS_BY_CHAR.keys())

            if meeting_day_chars - valid_day_chars:
                raise ValueError("""Invalid day character found 
                    in daystring {}""".format(meeting['days']))
            else:
                for c in meeting_day_chars & valid_day_chars:
                    name = const.MEETING_DAYS_BY_CHAR[c]
                    meeting_values[name] = True
                for c in valid_day_chars - meeting_day_chars:
                    name = const.MEETING_DAYS_BY_CHAR[c]
                    meeting_values[name] = False
        except ValueError: 
            for day_name in const.MEETING_DAYS_BY_CHAR.values():
                meeting_values[day_name] = None

        cur.execute("""INSERT INTO meetings 
            (course_id, 
            start_time, 
            end_time, 
            location, 
            monday, 
            tuesday, 
            wednesday, 
            thursday, 
            friday, 
            saturday) VALUES 
            (%(course_id)s, 
            %(start_time)s,
            %(end_time)s,
            %(location)s, 
            %(monday)s,
            %(tuesday)s,
            %(wednesday)s,
            %(thursday)s,
            %(friday)s,
            %(saturday)s);""", meeting_values)

def _course_fields_from_obj(course):
    course_fields = {
        'term_year': course.term.year , 
        'term_month': course.term.session.value,
        'crn': course.crn,
        'subject': const.SUBJECT_CODES_BY_NAME.get(course.subject, course.subject),
        'max_enrollment': course.max_enrollment,
        'number': course.number,
        'title': course.title,
        'available_seats' : course.available_seats,
        'description': course.description,
        'section': course.section ,
        'drop_time': course.drop_time,
        'prerequisites': course.prerequisites,
        'ge_areas': course.ge_areas
    }
    
    if isinstance(course.units, tuple):
        course_fields['units_low'], course_fields['units_hi'] = course.units
    else:
        course_fields['units_low'] = course_fields['units_hi'] = course.units

    course_fields['instructor_id'] = get_instructor_id(course.instructor)

    return course_fields

def insert_course_row(course_fields):
    cur.execute("""INSERT INTO courses 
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
        prerequisites,
        ge_areas) 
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
        %(prerequisites)s,
        %(ge_areas)s
        WHERE NOT EXISTS (
            SELECT 1 FROM courses WHERE 
                term_year = %(term_year)s AND term_month = %(term_month)s AND crn = %(crn)s
        ) RETURNING id;""", course_fields)

def update_existing_course(course_fields):
    cur.execute("""
        UPDATE courses SET
            term_year = %(term_year)s,
            term_month = %(term_month)s,
            crn = %(crn)s,
            units_low = %(units_low)s,
            units_hi = %(units_hi)s,
            subject = %(subject)s,
            max_enrollment = %(max_enrollment)s,
            number = %(number)s,
            title = %(title)s,
            available_seats = %(available_seats)s,
            instructor_id = %(instructor_id)s,
            description = %(description)s,
            section = %(section)s,
            drop_time = %(drop_time)s,
            prerequisites = %(prerequisites)s,
            ge_areas = %(ge_areas)s
        WHERE term_year = %(term_year)s AND term_month = %(term_month)s AND crn = %(crn)s
        """, course_fields)

def insert_course(course):
    course_fields = _course_fields_from_obj(course)
    insert_course_row(course_fields)

    course_id = None
    try:
        row = cur.fetchone()
        course_id = row[0]
    except TypeError:
        # Duplicate course
        update_existing_course(course_fields)
        conn.commit()
        if course.prerequisites:
            import ipdb; ipdb.set_trace()
    except psycopg2.ProgrammingError:
        conn.commit()
        return
    
    if course.meetings:
        insert_meetings_for_course(course_id, course.meetings)
    conn.commit()

def _scrape_registrar_detail(term, start_subject=None):
    r = Registrar()    
    for subject in const.SUBJECTS:
        if start_subject and subject < start_subject:
            continue
        crns = None
        while crns == None:
            with eventlet.Timeout(const.QUERY_TIMEOUT, False):
                logger.info('listing crns for subject {}'.format(subject))
                try:
                    crns = r.course_query(term, subject=subject)
                except Exception as e:
                    logger.exception('exception on r.course_query for term: {}'.format(term))
                    continue
            
            if crns == None:
                logger.warn('timeout listing crns for {}'.format(crns))

        for crn in crns:
            course_detail = None
            logline = 'term: {}, crn: {}'.format(term, crn)

            while course_detail == None:
                with eventlet.Timeout(const.QUERY_TIMEOUT, False):
                    try:
                        course_detail = r.course_detail(term, crn)
                    except Exception as e:
                        logger.exception('exception on r.course_detail: {}'.format(course_detail))
                        continue

                if course_detail == None:
                    logger.warn('timeout querying course detail {}'.format(logline))

            logger.info(logline)
            try:
                insert_course(course_detail)
            except Exception as e:
                conn.rollback()
                logger.exception('exception inserting course {}'.format(course_detail))

def _scrape_sisweb_detail(term, username, password, start_subject=None):
    sw = Sisweb(username, password)
    for subject in const.SUBJECTS:
        logger.info('Scraping subject {}'.format(subject))
        courses = sw.course_query(term, subject)
        for course in courses:
            insert_course(course)

def scrape_course_detail(term, start_subject=None, username=None, password=None):
    year = int(term.year)
    month = int(term.session.value)
    if year < 2008 or (year > 2015 and month > 1):
        _scrape_sisweb_detail(term, username, password)
    else:
        _scrape_registrar_detail(term)

def main():
    try:
        start_subject = sys.argv[1]
    except IndexError:
        start_subject = None
    
    scrape_course_detail(Term(2015, 'fall'), start_subject)

if __name__ == "__main__":
    main()