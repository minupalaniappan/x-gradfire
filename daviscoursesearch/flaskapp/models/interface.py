import psycopg2
import logging
import json
import os.path
from datetime import datetime
from .tokenizer import tokenize
from .models import QueryConditions
from ...common import config

logger = logging.getLogger(__name__)
logger.setLevel(logging.DEBUG)

log_file = os.path.join(config.logging_dir, 'query.log')
log_handler = logging.FileHandler(log_file)
logger.addHandler(log_handler)

conn = psycopg2.connect("dbname=davis_course_search user=dcs")

class DbInterface(object):
  def __init__(self):
    self.cur = conn.cursor()

  def query_and_commit(self, query, *args, **kwargs):
    try:
      self.cur.execute(query, *args, **kwargs)
      print(self.cur.query)
      conn.commit()
    except psycopg2.InternalError as e:
      conn.rollback()
      self.cur.execute(query, *args, **kwargs)

  def course_query(self, query, *args, **kwargs):
    try:
      self.cur.execute(query, *args, **kwargs)
    except psycopg2.InternalError as e:
      import ipdb; ipdb.set_trace()
      conn.rollback()
      self.cur.execute(query, *args, **kwargs)

    columns = [column[0] for column in self.cur.description]

    for record in self.cur:
      row_mapping = {columns[i]: record[i] for i in range(0, len(columns))}
      course = {
        'id': row_mapping['id'],
        'term_year': row_mapping['term_year'],
        'term_month': row_mapping['term_month'],
        'crn': row_mapping['crn'],
        'units_low': row_mapping['units_low'],
        'units_hi': row_mapping['units_hi'],
        'subject': row_mapping['subject'],
        'max_enrollment': row_mapping['max_enrollment'],
        'number': row_mapping['number'],
        'title': row_mapping['title'],
        'available_seats': row_mapping['available_seats'],
        'instructor_id': row_mapping['instructor_id'],
        'description': row_mapping['description'],
        'section': row_mapping['section'],
        'drop_time': row_mapping['drop_time']
      }
      course['instructor'] = self.get_instructor_by_id(course['instructor_id'])
      del course['instructor_id']
      yield course

  def get_instructor_by_id(self, id):
    self.cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
    return self.cur.fetchone()[0]

  def get_courses(self, **filters):
    query = "SELECT * FROM courses"
    
    if filters:
      query += " WHERE "
      comparisons = list()
      
      for column, value in filters.items():
        cmpr = "{0} = %({0})s".format(column)
        comparisons.append(cmpr)
      
      query += ' AND '.join(comparisons) + ';'

    yield from self.course_query(query, filters)

  def _latest_available_term(self):
    query = "SELECT term_year, term_month FROM courses ORDER BY (term_year, term_month) DESC LIMIT 1"

    self.cur.execute(query)
    return self.cur.fetchone()

  def _sql_conditions_for_tokens(self, tokens):
    """
    CRN and no other tokens, assume term year/month are latest available.
    """
    conditions = []

    for token in tokens:
      conditions.append(QueryConditions.condition_for_token(token))

    return ' AND '.join(conditions)

  def _sql_ordering_for_tokens(self, tokens):
    return ' ORDER BY term_year, term_month'

  def _log_query(self, query, tokens):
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

  def courses_for_search_query(self, query, page=0):
    tokens = tokenize(query)
    self._log_query(query, tokens)
    
    sql_conditions = self._sql_conditions_for_tokens(tokens)
    sql_query = """SELECT * FROM courses WHERE {}""".format(sql_conditions)
    # TODO Sorting
    # Default is term_year, term_month DESC
    sql_query += self._sql_ordering_for_tokens(tokens)
    
    return self.course_query(sql_query)

    # build query from token combinations
    
    # multi-course matches 
    # Use exact match tokens to filter query 

    # Use ranked tokens to sort

dbi = DbInterface()