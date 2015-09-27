import psycopg2

conn = psycopg2.connect("dbname=davis_course_search user=dcs")

class DbInterface(object):
	def __init__(self):
		self.cur = conn.cursor()

	def course_query(self, query, *args, **kwargs):
		try:
			self.cur.execute(query, *args, **kwargs)
		except psycopg2.InternalError:
			conn.rollback()
			self.cur.execute(query, *args, **kwargs)

		columns = [column[0] for column in self.cur.description]

		for record in self.cur:
			row_mapping = {columns[i]: record[i] for i in range(0, len(columns))}
			course = {
				'term_year': row_mapping['term_year'],
				'term_year': row_mapping['term_year'],
 				'term_month': row_mapping['term_month'],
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
 				'drop_time': row_mapping['drop_time']
			}
			course['instructor'] = self.get_instructor_by_id(course['instructor_id'])
			del course['instructor_id']
			yield course

	def get_instructor_by_id(self, id):
		self.cur.execute("SELECT name FROM instructors WHERE id=%s", (id,))
		return self.cur.fetchone()[0]

	def get_courses(self, **filters):
		query = "SELECT * FROM courses"
		
		if filters:
			query += " WHERE "
			comparisons = list()
			for column, value in filters.items():
				print(column, value)

				cmpr = "{0} = %({0})s".format(column)
				comparisons.append(cmpr)
			query += ','.join(comparisons) + ';'
			print(query)

		yield from self.course_query(query, filters)