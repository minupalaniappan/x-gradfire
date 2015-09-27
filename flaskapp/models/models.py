class Course(object):
    def __init__(self, term_year=None, term_month=None, crn=None, units_low=None, units_hi=None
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
    
