import psycopg2
conn = psycopg2.connect("dbname=davis_course_search user=dcs")
conn.autocommit = True

def query_and_commit(self, query, *args, **kwargs):
    try:
      cur = conn.cursor()
      cur.execute(query, *args, **kwargs)
      conn.commit()
    except psycopg2.InternalError as e:
      conn.rollback()
      raise e