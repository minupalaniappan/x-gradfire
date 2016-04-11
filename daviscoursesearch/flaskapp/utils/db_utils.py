from ...common import config
import psycopg2
conn = psycopg2.connect("dbname={}".format(config.db_name))
conn.autocommit = True

import redis
redis_conn = redis.StrictRedis()