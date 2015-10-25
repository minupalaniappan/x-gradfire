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
      row_mapping = {columns[i]: record[i] for i in range(0, len(columns))}
      course = {
        'id': row_mapping['id'],
        'term_year': row_mapping['term_year'],
        'term_month': row_mapping['term_month'],
        'session': const.TERM_SESSION_BY_MONTH[str(row_mapping['term_month'])],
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
        'drop_time': row_mapping['drop_time'],
        'ge_areas': row_mapping['ge_areas']
      }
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