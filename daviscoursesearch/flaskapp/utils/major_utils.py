from .db_utils import conn as db_conn

def majors_by_id():
  """
  Returns list of tuple (id, major_name)
  """
  cur = db_conn.cursor()
  cur.execute("SELECT id, name FROM majors ORDER BY name asc")
  return cur.fetchall()