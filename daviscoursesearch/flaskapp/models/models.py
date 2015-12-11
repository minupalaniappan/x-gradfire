from ...common import constants as const
from copy import deepcopy
from itertools import chain
import collections

class CourseQuery(object):
  def __init__(self, table_alias='courses', condition='', fields=('*',), subquery=None, joins=tuple(),
    where_conditions=(), order_by=(), limit=None, offset=None):
    """
    Parameters:
      table_alias: string, SELECT * FROM courses table_alias
      condition: string e.g. DISTINCT ON ...
      fields: tuple column names
      subquery: CourseQuery object to substitute in FROM statement
      join: optional tuple
        (sql string omitting 'JOIN' prefix, (optional) value1, value2, ...)
      where_conditions: sequence of condition tuples (sql, value)
      order_by: tuple of conditions following 'ORDER BY'
      limit: number following 'LIMIT'

      everything is optional
    """
    self.table_alias = table_alias
    self.condition = condition
    self.fields = fields
    self.subquery = subquery
    self.joins = joins
    self.where_conditions = where_conditions
    self.order_by = order_by
    self.limit = limit
    self.offset = offset

  def count_query(self):
    query = deepcopy(self)
    query.fields = ('COUNT(DISTINCT (courses.term_year, courses.term_month, courses.subject, courses.number))',)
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

    joins = self.joins + other.joins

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
      joins=joins,
      where_conditions=tuple(self.where_conditions) + tuple(other.where_conditions),
      order_by=self.order_by + other.order_by,
      limit=limit,
      offset=offset)

  def sql_and_values(self):
    values = list()

    if not self.subquery:
      from_ = 'courses {}'.format(self.table_alias)
    else:
      subquery_sql, subquery_vals = self.subquery.sql_and_values()
      values += subquery_vals
      from_ = '({}) as {}'.format(subquery_sql, self.table_alias)

    query = 'SELECT {} {} FROM {}'.format(self.condition, ','.join(self.fields), from_)
    if self.joins:
      query += ' JOIN {}'.format(' JOIN'.join([join[0] for join in self.joins]))
      values += chain(*[join[1:] for join in self.joins if len(join) > 1])

    if self.where_conditions:
      sql_conditions = list()
      condition_values = list()
      for condition in self.where_conditions:
        try:
          sql, corresp_values = condition
          if isinstance(corresp_values, CourseQuery):
            # Value is a subquery; format its sql and add its values in order
            subquery_sql, subquery_vals = corresp_values.sql_and_values()
            sql = sql.replace('%s', subquery_sql)
            condition_values += subquery_vals
          else:
            if isinstance(corresp_values, collections.Iterable) and not isinstance(corresp_values, str):
              condition_values += corresp_values
            else:
              condition_values.append(corresp_values)

          sql_conditions.append(sql)
        except ValueError:
          # where condition is sql-only; add it to sql_conditions
          if isinstance(condition, str):
            sql_conditions.append(condition)
          else:
            sql_conditions.append(condition[0])

      query += ' WHERE {}'.format(' AND '.join(sql_conditions))
      values += condition_values

    if self.order_by:
      query += ' ORDER BY {}'.format(','.join(self.order_by))

    if self.limit:
      query += ' LIMIT {}'.format(self.limit)

    if self.offset:
      query += ' OFFSET {}'.format(self.offset)


    return (query, values)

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
            ge_areas: Double-comma separated list of ge_area names to filter on
        """
        ge_area_seq = ge_areas.split(',,')
        array_elements = ','.join(['%s' for a in ge_area_seq])
        return ('ARRAY[{}]::text[] && courses.ge_areas'.format(array_elements), ge_area_seq)

    @classmethod
    def term_year(cls, year):
        return ('term_year = %s', year)

    @classmethod
    def term_month(cls, term_month):
        return ('term_month = %s', term_month)

    @classmethod
    def seats_available(cls, *args):
      return ('total_available_seats > 0',)

filter_conditions_by_name = {
    'ge_areas': FilterConditions.ge_areas,
    'seats_avail': FilterConditions.seats_available
    # TODO return CourseQuery instead of tuple conditions
    # 'term_year': FilterConditions.term_year,
    # 'term_month': FilterConditions.term_month
}

"""
SELECT * from courses c1  # support table alias
    JOIN major_courses mc ON mc.major_id = 9 AND mc.course_number = c1.number AND mc.course_subject = c1.subject
WHERE NOT EXISTS
    (SELECT 1 FROM courses c2
        JOIN students_completed_courses scc on scc.course_id = c2.id
    WHERE c1.subject = c2.subject AND c1.number = c2.number);
"""
class PersonalizedFilters(object):
    @classmethod
    def personalize_to_major(cls, user_meta):
      return CourseQuery(
        joins=((
          """majors_required_courses mrc ON
          mrc.major_id = %s AND
            courses.subject = mrc.subject AND
            courses.number = mrc.number""", user_meta['major_id']),),
        where_conditions=[(
          """NOT EXISTS (
          SELECT 1 FROM courses c
          JOIN students_completed_courses scc ON scc.course_id = c.id AND scc.student_id = %s
          WHERE c.subject = courses.subject AND c.number = courses.number)""", user_meta['id'])])

    @classmethod
    def satisfy_ge(cls, user_meta):
        return CourseQuery(
            fields=('sgp.ge_area', '*'),
            joins=(("""students_ge_progress sgp ON sgp.student_id = %s
                AND sgp.is_complete = false
                AND courses.ge_areas @> ARRAY[sgp.ge_area]::text[]""", user_meta['id']),))

    @classmethod
    def satisfy_major(cls, user_meta):
        exclude_completed_courses_query = CourseQuery(
            fields=('1',),
            table_alias='c2',
            joins=(("""students_completed_courses scc
                ON scc.student_id = %s AND scc.course_id = c2.id""", user_meta['id']),),
            where_conditions=['c1.subject = c2.subject', 'c1.number = c2.number']
            )
        return CourseQuery(
            table_alias='c1',
            joins=(("""major_courses mc ON
                mc.major_id = %s
                    AND mc.course_number = c1.number
                    AND mc.course_subject = c1.subject""", user_meta['major_id']),),
            where_conditions=[('NOT EXISTS (%s)', exclude_completed_courses_query)]
            )

personalized_filters_by_name = {
    'pslz_major': PersonalizedFilters.personalize_to_major,
    'satisfy_my_ge': PersonalizedFilters.satisfy_ge,
    'satisfy_major': PersonalizedFilters.satisfy_major
}

class QueryConditions(object):
    @classmethod
    def condition_for_token(cls, token):
        return query_conditions_by_token_type[token.type](token)

    @classmethod
    def crn(cls, token):
        return ('courses.crn = %s', token.normalized_value)

    @classmethod
    def course_number(cls, token):
        return ('left(courses.number, %s) = %s', (len(token.normalized_value), token.normalized_value))

    @classmethod
    def subject(cls, token):
        return ('courses.subject = %s', token.normalized_value)

    @classmethod
    def term_year(cls, token):
        return ('courses.term_year = %s', token.normalized_value)

    @classmethod
    def term_month(cls, token):
        return ('courses.term_month = %s', token.normalized_value)

    @classmethod
    def unit(cls, token):
        return ('courses.term_year = %s', token.normalized_value)

query_conditions_by_token_type = {
    'crn': QueryConditions.crn,
    'course_number': QueryConditions.course_number,
    'subject': QueryConditions.subject,
    'term_year': QueryConditions.term_year,
    'term_month': QueryConditions.term_month,
    'unit': QueryConditions.unit
}