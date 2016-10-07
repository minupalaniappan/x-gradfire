from ...utils.course_utils import course_query
from ...utils import student_utils as student
from ...models.models import CourseQuery, FilterConditions
from ....common import constants
COURSES_PER_PAGE = 20
def _major_courses_for_user(user_id):
    user_meta = student.user_meta_by_id(user_id)
    major_ids = [major['id'] for major in user_meta['majors']]
    query = CourseQuery(joins=(('JOIN', """ majors_required_courses mrc
            ON mrc.major_id = ANY(%s)
               AND courses.subject = mrc.subject
               AND courses.number = mrc.number""", major_ids),))
    query = query.merge(FilterConditions.term_at_least(constants.CURRENT_TERM))
    query = query.merge(FilterConditions.lower_and_upper())

    return course_query(*query.sql_and_values())

def _ge_courses():
    query = CourseQuery(where_conditions=[('array_length(ge_areas, 1) > 0',)])
    query = query.merge(FilterConditions.term_at_least(constants.CURRENT_TERM))
    query = query.merge(FilterConditions.lower_and_upper())

    return course_query(*query.sql_and_values())

def _no_prereq_courses():
    query = CourseQuery(where_conditions=[('array_length(ge_areas, 1) = 0',)])
    query = query.merge(FilterConditions.term_at_least(constants.CURRENT_TERM))
    query = query.merge(FilterConditions.lower_and_upper())

    return course_query(*query.sql_and_values())

def discover_courses(user_id, page=1):
    """
    Returns samples of courses:
        - relevant to user's major(s)
        - containing GE fulfillments
        - with no prerequisites

    Notes
        Drilldown: Explore and Exploit
        Exploit:
            ge fulfillments
            major
        Explore:
            irrelvant classes

        small class y/n define a threshold


    """
    major_courses = _major_courses_for_user(user_id)

    ge_courses = _ge_courses()

    no_prereq_courses = _no_prereq_courses()

    discoveries = major_courses + ge_courses + no_prereq_courses
    return discoveries