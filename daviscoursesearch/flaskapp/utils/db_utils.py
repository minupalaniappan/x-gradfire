from ...common import config
import psycopg2
conn = psycopg2.connect("dbname={} user=dcs".format(config.db_name))
conn.autocommit = True

def query_and_commit(query, *args, **kwargs):
    try:
      cur = conn.cursor()
      cur.execute(query, *args, **kwargs)
      conn.commit()
    except psycopg2.InternalError as e:
      conn.rollback()
      raise e