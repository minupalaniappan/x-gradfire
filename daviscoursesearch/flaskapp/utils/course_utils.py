class CourseQuery(object):
  def __init__(self, condition='', fields=('*',), subquery=None, join='', 
    where_conditions=(), order_by=(), limit=None):
    """
    Parameters:
      condition: string e.g. DISTINCT ON ...
      fields: tuple column names
      subquery: CourseQuery object to substitute in FROM statement
      join: optional string following 'JOIN'
      where_conditions: tuple of conditions following 'WHERE'
      order_by: tuple of conditions following 'ORDER BY'
      limit: number following 'LIMIT'

      everything is optional
    """
    self.condition = condition
    self.fields = fields
    self.subquery = subquery
    self.join = join
    self.where_conditions = where_conditions
    self.order_by = order_by
    self.limit = limit

  def merge(self, other):
    # TODO make this DRY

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

    return CourseQuery(
      condition=condition,
      subquery=subquery,
      fields=tuple(set(self.fields + other.fields)),
      join=join,
      where_conditions=tuple(self.where_conditions) + tuple(other.where_conditions),
      order_by=self.order_by + other.order_by,
      limit=limit)

  def __str__(self):
    if not self.subquery:
      from_ = 'courses'
    else:
      from_ = '({}) as courses'.format(str(self.subquery))

    query = 'SELECT {} {} FROM {}'.format(self.condition, ','.join(self.fields), from_)
    if self.join:
      query += ' JOIN {}'.format(self.join)
    if self.where_conditions:
      query += ' WHERE {}'.format(' AND '.join(self.where_conditions))
    if self.order_by:
      query += ' ORDER BY {}'.format(','.join(self.order_by))
    if self.limit:
      query += ' LIMIT {}'.format(self.limit)
    return query

"""
select sgp.ge_area, ge_areas from courses 
  join students_ge_progress sgp on sgp.student_id = 1 
    and courses.ge_areas @> ARRAY[sgp.ge_area]::text[]  
  WHERE ...
  ORDER BY sgp.units ASC, courses.term_year DESC, courses.term_month DESC 
  LIMIT 100;
"""



