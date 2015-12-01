import json
from .db_utils import conn as db_conn

def majors_by_id():
  """
  Returns list of tuple (id, major_name)
  """
  cur = db_conn.cursor()
  cur.execute("SELECT id, name FROM majors ORDER BY name asc")
  return cur.fetchall()

def get_major_reqs(major_id):
  cur = db_conn.cursor()
  cur.execute("SELECT requirements_json FROM majors WHERE id=%s", (major_id,))
  return cur.fetchone()[0]

def store_major_reqs(major_id, req_json):
  cur = db_conn.cursor()
  cur.execute("UPDATE majors SET requirements_json=%s WHERE id=%s", (req_json, major_id))