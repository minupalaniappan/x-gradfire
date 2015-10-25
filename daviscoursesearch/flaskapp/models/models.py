from ..utils.student_utils import major_id_for_student_id
from ...common import constants as const
from copy import deepcopy
class CourseQuery(object):
  def __init__(self, table_alias='courses', condition='', fields=('*',), subquery=None, join='', 
    where_conditions=(), order_by=(), limit=None, offset=None):
    """
    Parameters:
      table_alias: string, SELECT * FROM courses table_alias
      condition: string e.g. DISTINCT ON ...
      fields: tuple column names
      subquery: CourseQuery object to substitute in FROM statement
      join: optional string following 'JOIN'
      where_conditions: tuple of conditions following 'WHERE'
      order_by: tuple of conditions following 'ORDER BY'
      limit: number following 'LIMIT'

      everything is optional
    """
    self.table_alias = table_alias
    self.condition = condition
    self.fields = fields
    self.subquery = subquery
    self.join = join
    self.where_conditions = where_conditions
    self.order_by = order_by
    self.limit = limit
    self.offset = offset

  def count_query(self):
    query = deepcopy(self)
    query.fields = ('COUNT(DISTINCT (term_year, term_month, subject, number))',)
    query.condition = ''
    query.order_by = ()
    query.offset =  None
    return query

  def merge(self, other):
    # TODO make this DRY
    table_alias = self.table_alias
    if not table_alias:
      table_alias = other.table_alias

    subquery = self.subquery
    if not subquery:
      subquery = other.subquery

    condition = self.condition
    if not condition:
      condition = other.condition

    join = self.join
    if not join:
      join = other.join

    limit = self.limit
    if not limit:
      limit = other.limit

    offset = self.offset
    if not offset:
        offset = other.offset

    return CourseQuery(
      table_alias=table_alias,
      condition=condition,
      subquery=subquery,
      fields=tuple(set(self.fields + other.fields)),
      join=join,
      where_conditions=tuple(self.where_conditions) + tuple(other.where_conditions),
      order_by=self.order_by + other.order_by,
      limit=limit,
      offset=offset)

  def __str__(self):
    if not self.subquery:
      from_ = 'courses {}'.format(self.table_alias)
    else:
      from_ = '({}) as {}'.format(str(self.subquery), self.table_alias)

    query = 'SELECT {} {} FROM {}'.format(self.condition, ','.join(self.fields), from_)
    if self.join:
      query += ' JOIN {}'.format(self.join)
    if self.where_conditions:
      query += ' WHERE {}'.format(' AND '.join(self.where_conditions))
    if self.order_by:
      query += ' ORDER BY {}'.format(','.join(self.order_by))
    if self.limit:
      query += ' LIMIT {}'.format(self.limit)
    if self.offset:
      query += ' OFFSET {}'.format(self.offset)
    
    return query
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
        ge_array_elements = "'{}'".format(ge_areas.replace(',,', "','"))

        return 'ARRAY[{}]::text[] && courses.ge_areas'.format(ge_array_elements)
    
    @classmethod
    def term_year(cls, year):
        return 'term_year = {}'.format(year)
    
    @classmethod
    def term_month(cls, term_month):
        return 'term_month = {}'.format(term_month)

filter_conditions_by_name = {
    'ge_areas': FilterConditions.ge_areas,
    'term_year': FilterConditions.term_year,
    'term_month': FilterConditions.term_month
}

"""
SELECT * from courses c1  # support table alias
    JOIN major_courses mc ON mc.major_id = 9 AND mc.course_number = c1.number AND mc.course_subject = c1.subject 
WHERE NOT EXISTS 
    (SELECT 1 FROM courses c2 
        JOIN students_completed_courses scc on scc.course_id = c2.id 
    WHERE c1.subject = c2.subject AND c1.number = c2.number);
"""
class RequirementFilters(object):
    @classmethod
    def satisfy_ge(cls, user_id):
        return CourseQuery(
            fields=('sgp.ge_area', '*'),
            join="""students_ge_progress sgp ON sgp.student_id = {} 
                AND courses.ge_areas @> ARRAY[sgp.ge_area]::text[]""".format(user_id),
            order_by=('sgp.units ASC',))
    @classmethod
    def satisfy_major(cls, user_id):
        major_id = major_id_for_student_id(user_id)
        exclude_completed_courses_query = CourseQuery(
            fields=('1',),
            table_alias='c2',
            join="""students_completed_courses scc 
                ON scc.student_id = {} AND scc.course_id = c2.id""".format(user_id),
            where_conditions=['c1.subject = c2.subject', 'c1.number = c2.number']
            )
        return CourseQuery(
            table_alias='c1',
            join="""major_courses mc ON 
                mc.major_id = {} 
                    AND mc.course_number = c1.number 
                    AND mc.course_subject = c1.subject""".format(major_id),
            where_conditions=['NOT EXISTS ({})'.format(exclude_completed_courses_query)]
            )

requirement_filters_by_name = {
    'satisfy_my_ge': RequirementFilters.satisfy_ge,
    'satisfy_major': RequirementFilters.satisfy_major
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