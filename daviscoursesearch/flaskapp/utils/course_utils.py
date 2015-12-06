from .db_utils import conn as db_conn
from ...common.tokenizer import tokenize
from ..models.models import CourseQuery, RequirementFilters, QueryConditions, filter_conditions_by_name, requirement_filters_by_name
from ...common import config
from ...common import constants as const
from datetime import datetime
import json
import logging
import os
import psycopg2

logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

log_file = os.path.join(config.logging_dir, 'query.log')
log_handler = logging.FileHandler(log_file)
logger.addHandler(log_handler)

def units_for_course(subject, number):
  """
  Returns unit range: (low, hi)
  """
  cur = db_conn.cursor()
  cur.execute("""SELECT units_low, units_hi FROM courses WHERE subject = %s AND number = %s
    ORDER BY term_year DESC, term_month DESC LIMIT 1""", (subject, number))
  row = cur.fetchone()
  if row:
    return tuple([float(units) for units in row])
  else:
    return None

def courses_for_number_range(subject, number_range):
  cur = db_conn.cursor()

  cur.execute("""SELECT DISTINCT number FROM courses
    WHERE subject = %s and
      substring(number, 0, 4)::integer <@ int4range(%s, %s)
  """, (subject, int(number_range[0]), int(number_range[1])))
  return [(subject, number) for number in cur.fetchall()]

def units_for_course_range(subject, course_range):
  cur = db_conn.cursor()
  cur.execute("""SELECT min(units_low), max(units_hi) FROM courses
    WHERE subject = %s and substring(number, 0, 4)::integer <@ int4range(%s, %s)""",
    (subject, *course_range))
  return tuple([float(units) for units in cur.fetchone()])

def course_query(query, *args, **kwargs):
  cur = db_conn.cursor()
  try:
    cur.execute(query, *args, **kwargs)
  except psycopg2.InternalError as e:
    db_conn.rollback()
    cur.execute(query, *args, **kwargs)

  columns = [column[0] for column in cur.description]

  records = cur.fetchall()
  courses = list()
  for record in records:
    course = {columns[i]: record[i] for i in range(0, len(columns))}
    course['session'] = const.TERM_SESSION_BY_MONTH[str(course['term_month'])]
    course['instructor'] = get_instructor_by_id(course['instructor_id'])
    del course['instructor_id']
    courses.append(course)

  return courses

def get_instructor_by_id(id):
  cur = db_conn.cursor()
  cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
  return cur.fetchone()[0]

def get_courses(**filters):
  query = "SELECT * FROM courses"

  if filters:
    query += " WHERE "
    comparisons = list()

    for column, value in filters.items():
      cmpr = "{0} = %({0})s".format(column)
      comparisons.append(cmpr)

    query += ' AND '.join(comparisons) + ';'

  yield from course_query(query, filters)

def _sql_conditions_for_tokens(tokens):
  """
  CRN and no other tokens, assume term year/month are latest available.
  """
  conditions = []

  for token in tokens:
    conditions.append(QueryConditions.condition_for_token(token))

  return conditions

def _sql_ordering_for_tokens(tokens):
  return ('term_year DESC', 'term_month DESC')

def _sql_conditions_for_filters(filters):
  conditions = []
  for fltr, value in filters.items():
    try:
      cnd = filter_conditions_by_name[fltr](value)
      conditions.append(cnd)
    except KeyError:
      pass
  return conditions

# def _requirement_filter/

def _sql_query_for_requirement_filter(filters, user_meta):
  for fltr, value in filters.items():
    try:
      query = requirement_filters_by_name[fltr](user_meta)
      return query
    except KeyError:
      pass

def _log_search_query(query, tokens):
  timestamp = datetime.now().strftime('%m/%d/%Y:%H:%M:%S')
  log_info = {
    'timestamp': timestamp,
    'query': query,
    'tokens': [
      {'type': token.type,
       'keywords': token.keywords,
       'value': token.normalized_value
      } for token in tokens
    ]
  }
  logger.debug(json.dumps(log_info))

def course_numbers_for_subject(subject, min_number=None, max_number=None):
  cur = db_conn.cursor()
  query = "SELECT DISTINCT(number) FROM courses WHERE subject = %s"
  if min_number:
    query += " AND substring(number, 0, 4)::integer => %s"
  if max_number:
    query += " AND substring(number, 0, 4)::integer <= %s"

  cur.execute(query, (subject, min_number, max_number))
  return [row[0] for row in cur.fetchall()]

def courses_for_search_query(request_args, user_meta, page=1):
  query = request_args.get('q', '')
  tokens = tokenize(query)
  _log_search_query(query, tokens)

  query_sql_conditions = _sql_conditions_for_tokens(tokens)
  query_sql_ordering = _sql_ordering_for_tokens(tokens)

  keyword_sql_query = CourseQuery(where_conditions=query_sql_conditions,
    order_by=query_sql_ordering)

  filter_sql_conditions = _sql_conditions_for_filters(request_args)
  filter_requirement_query = _sql_query_for_requirement_filter(request_args, user_meta)
  filter_sql_query = CourseQuery(where_conditions=filter_sql_conditions)
  if filter_requirement_query:
    filter_sql_query = filter_requirement_query.merge(filter_sql_query)
    filter_sql_query.subquery = CourseQuery(condition='DISTINCT ON (term_year, term_month, subject, number, title)')
  else:
    keyword_sql_query.condition = 'DISTINCT ON (term_year, term_month, subject, number, title)'

  sql_query = filter_sql_query.merge(keyword_sql_query)
  sql_query.limit = const.COURSES_PER_PAGE
  sql_query.offset = const.COURSES_PER_PAGE * (page - 1)

  courses = course_query(*sql_query.sql_and_values())

  cur = db_conn.cursor()
  cur.execute(*sql_query.count_query().sql_and_values())
  count = cur.fetchone()[0]
  return (courses, count)