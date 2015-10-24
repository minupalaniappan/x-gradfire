from ..utils.course_utils import CourseQuery

class Course(object):
    def __init__(self, term_year=None, term_month=None, crn=None, units_low=None, units_hi=None,
        subject=None, max_enrollment=None, number=None, title=None, available_seats=None, 
        instructor_id=None, description=None, section=None, drop_time=None, prerequesites=None):
        self.term_year = term_year
        self.term_month = term_month
        self.crn = crn
        self.units_low = units_low
        self.units_hi = units_hi
        self.subject = subject
        self.max_enrollment = max_enrollment
        self.number = number
        self.title = title
        self.available_seats = available_seats
        self.instructor_id = instructor_id
        self.description = description
        self.section = section
        self.drop_time = drop_time

class FilterConditions(object):
    @classmethod
    def ge_areas(cls, ge_areas):
        """
        Parameters:
            ge_areas: Comma separated list of ge_areas to filter on
        """
        ge_array_elements = "'{}'".format(ge_areas.replace(',', "','"))

        return 'ARRAY[{}]::text[] && courses.ge_areas'.format(ge_array_elements)

filter_conditions_by_name = {
    'ge_areas': FilterConditions.ge_areas
}

"""
ELECT sgp.ge_area,* FROM 
(SELECT DISTINCT ON (term_year, term_month, subject, number) * FROM courses) 
as courses JOIN students_ge_progress sgp on sgp.student_id = 1               and courses.ge_areas @> ARRAY[sgp.ge_area]::text[]  ORDER BY number DESC, term_year DESC,term_month DESC,sgp.units ASC LIMIT 10;
"""
class RequirementFilters(object):
    @classmethod
    def satisfy_ge(cls, user_id):
        return CourseQuery(
            fields=('sgp.ge_area', '*'),
            join="""students_ge_progress sgp ON sgp.student_id = {} 
                AND courses.ge_areas @> ARRAY[sgp.ge_area]::text[]""".format(user_id),
            order_by=('sgp.units ASC',))

requirement_filters_by_name = {
    'satisfy_my_ge': RequirementFilters.satisfy_ge
}

class QueryConditions(object):
    @classmethod
    def condition_for_token(cls, token):
        return query_conditions_by_token_type[token.type](token) 

    @classmethod
    def crn(cls, token):
        return "crn = '{}'".format(token.normalized_value)
        
    @classmethod
    def course_number(cls, token):
        return "number = '{}'".format(token.normalized_value)

    @classmethod
    def subject(cls, token):
        return "subject = '{}'".format(token.normalized_value)

    @classmethod
    def term_year(cls, token):
        return "term_year = '{}'".format(token.normalized_value)

    @classmethod
    def term_month(cls, token):
        return "term_month = '{}'".format(token.normalized_value)

    @classmethod
    def unit(cls, token):
        return "term_year = '{}'".format(token.normalized_value)


query_conditions_by_token_type = {
    'crn': QueryConditions.crn,
    'course_number': QueryConditions.course_number,
    'subject': QueryConditions.subject,
    'term_year': QueryConditions.term_year,
    'term_month': QueryConditions.term_month,
    'unit': QueryConditions.unit 
}