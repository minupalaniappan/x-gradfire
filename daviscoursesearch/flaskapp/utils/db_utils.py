from ...common import config
import psycopg2
conn = psycopg2.connect("dbname={} user=dcs".format(config.db_name))
conn.autocommit = True
