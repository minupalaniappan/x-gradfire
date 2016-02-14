from rmp import RateMyProfessor as rmp
import psycopg2
conn = psycopg2.connect("dbname=davis_course_search")
conn.autocommit = True

def store_instructor_detail(detail):
	detail['ratings'] = [(rating['label'], rating['rating']) for rating in detail['ratings']]
	detail['tags'] = [(tag['tag'], tag['count']) for tag in detail['tags']]

	cur = conn.cursor()
	cur.execute("""INSERT INTO rmp_instructors (rmp_id, name, title, avg_grade, hotness, ratings, tags) 
		VALUES 
		(%(rmp_id)s, %(name)s, %(title)s, %(avg_grade)s, %(hotness)s, %(ratings)s, %(tags)s)
		""", detail)

def store_rmp_professors():
	instructors = rmp.get_instructors(n=3908)
	for instructor in instructors:
		detail = rmp.get_instructor_detail(instructor['pk_id'])
		store_instructor_detail(detail)

if __name__ == '__main__':
	store_rmp_professors()
