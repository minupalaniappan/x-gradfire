import psycopg2
import logging
import json
import os.path
from datetime import datetime
from .tokenizer import tokenize
from ...common import constants as const
conn = psycopg2.connect("dbname=davis_course_search user=dcs")
conn.autocommit = True

class DbInterface(object):
  def __init__(self):
    self.cur = conn.cursor()

  def query_and_commit(self, query, *args, **kwargs):
    try:
      self.cur.execute(query, *args, **kwargs)
      conn.commit()
    except psycopg2.InternalError as e:
      conn.rollback()
      raise e
      # self.cur.execute(query, *args, **kwargs)

  def course_query(self, query, *args, **kwargs):
    try:
      self.cur.execute(query, *args, **kwargs)
    except psycopg2.InternalError as e:
      conn.rollback()
      self.cur.execute(query, *args, **kwargs)

    columns = [column[0] for column in self.cur.description]

    records = self.cur.fetchall()
    courses = list()
    for record in records:
      course = {columns[i]: record[i] for i in range(0, len(columns))}
      course['session'] = const.TERM_SESSION_BY_MONTH[str(course['term_month'])]
      course['instructor'] = self.get_instructor_by_id(course['instructor_id'])
      del course['instructor_id']
      courses.append(course)

    return courses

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

    # build query from token combinations
    
    # multi-course matches 
    # Use exact match tokens to filter query 

    # Use ranked tokens to sort

dbi = DbInterface()