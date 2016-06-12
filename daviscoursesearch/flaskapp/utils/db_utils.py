from ...common import config
import psycopg2
conn = psycopg2.connect(host="discourse-pg", user="postgres", dbname=config.db_name)
conn.autocommit = True

import redis
redis_conn = redis.StrictRedis()