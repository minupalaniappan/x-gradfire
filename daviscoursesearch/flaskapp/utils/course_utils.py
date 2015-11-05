from ..models.interface import dbi
from ..models.tokenizer import tokenize
from ..models.models import CourseQuery, RequirementFilters, QueryConditions, filter_conditions_by_name, requirement_filters_by_name
from ...common import config
from ...common import constants as const
from datetime import datetime
import json
import logging
import os

logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

log_file = os.path.join(config.logging_dir, 'query.log')
log_handler = logging.FileHandler(log_file)
logger.addHandler(log_handler)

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

def _sql_query_for_requirement_filter(filters, user_id):
  for fltr, value in filters.items():
    try:
      query = requirement_filters_by_name[fltr](user_id)
      return query
    except KeyError:
      pass

def _log_query(query, tokens):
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

def courses_for_search_query(request_args, user_id, page=1):
  query = request_args.get('q', '')
  tokens = tokenize(query)
  _log_query(query, tokens)
  
  query_sql_conditions = _sql_conditions_for_tokens(tokens)
  query_sql_ordering = _sql_ordering_for_tokens(tokens)
  
  keyword_sql_query = CourseQuery(where_conditions=query_sql_conditions, 
    order_by=query_sql_ordering)

  filter_sql_conditions = _sql_conditions_for_filters(request_args)
  filter_requirement_query = _sql_query_for_requirement_filter(request_args, user_id)
  filter_sql_query = CourseQuery(where_conditions=filter_sql_conditions)
  if filter_requirement_query:
    filter_sql_query = filter_requirement_query.merge(filter_sql_query)
    filter_sql_query.subquery = CourseQuery(condition='DISTINCT ON (term_year, term_month, subject, number)')
  else:
    keyword_sql_query.condition = 'DISTINCT ON (term_year, term_month, subject, number)'
  
  sql_query = filter_sql_query.merge(keyword_sql_query)
  sql_query.limit = const.COURSES_PER_PAGE
  sql_query.offset = const.COURSES_PER_PAGE * (page - 1)

  courses = dbi.course_query(*sql_query.sql_and_values())
  dbi.cur.execute(*sql_query.count_query().sql_and_values())
  count = dbi.cur.fetchone()[0]
  return (courses, count)
