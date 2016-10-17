from ...utils.course_utils import course_query
from ...utils import student_utils as student
from ...models.models import CourseQuery, FilterConditions
from ....common import constants
import random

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

    courses = course_query(*query.sql_and_values())
    for course in courses:
        course['relevancy'] = 'major'

    return courses


def _ge_courses(*args):
    query = CourseQuery(where_conditions=[('array_length(ge_areas, 1) > 0',)])
    query = query.merge(FilterConditions.term_at_least(constants.CURRENT_TERM))
    query = query.merge(FilterConditions.lower_and_upper())

    courses = course_query(*query.sql_and_values())
    for course in courses:
        course['relevancy'] = 'ge'

    return courses

def _no_prereq_courses(*args):
    query = CourseQuery(where_conditions=[('coalesce(array_length(ge_areas, 1), 0) = 0',)])
    query = query.merge(FilterConditions.term_at_least(constants.CURRENT_TERM))
    query = query.merge(FilterConditions.lower_and_upper())
    courses = course_query(*query.sql_and_values())
    for course in courses:
        course['relevancy'] = 'no_prereq'

    return courses
def _reservoir_sample(courses, n):
    sample = []
    # TY Knuth
    for idx, course in enumerate(courses):
        if idx < n:
            sample.append(course)
        elif idx >= n and random.random() < n/float(idx+1):
            replace = random.randint(0,len(sample) - 1)
            sample[replace] = course

    return sample

DISCOVER_FUNC_BY_TYPE = {
    'major': _major_courses_for_user,
    'ge': _ge_courses,
    'random': _no_prereq_courses
}

def discover_courses(user_id, discover_type, page=1):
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
    discover_func = DISCOVER_FUNC_BY_TYPE[discover_type]

    discoveries = discover_func(user_id)

    start_idx = ((page-1) * COURSES_PER_PAGE)
    end_idx = page*COURSES_PER_PAGE

    return discoveries[start_idx:end_idx]