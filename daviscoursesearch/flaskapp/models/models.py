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

    @classmethod
    def subject(cls, token):
        # TODO implement ordering. Does this count as query condition? 
        pass

query_conditions_by_token_type = {
    'crn': QueryConditions.crn,
    'course_number': QueryConditions.course_number,
    'subject': QueryConditions.subject,
    'term_year': QueryConditions.term_year,
    'term_month': QueryConditions.term_month,
    'unit': QueryConditions.unit 
}