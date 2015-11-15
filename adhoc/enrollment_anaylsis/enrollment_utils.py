import json
import os
import psycopg2
import psycopg2.extras
conn = psycopg2.connect("dbname=davis_course_search user=dcs")

def get_all_enrollment_files(directoryname):
	enrollment_runs = list()
	os.chdir(directoryname)
	for f in os.listdir('.'):
		if f.startswith('run-') and not f.endswith('.err'):
			enrollment_runs.append(parse_enrollment_run(f))

	return enrollment_runs

def fetch_course_metadata(crn, term_year, term_month):
	cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
	cur.execute("SELECT subject, number, max_enrollment FROM courses WHERE crn=%s AND term_year=%s AND term_month=%s", (crn, term_year, term_month))

	return dict(cur.fetchone())

def parse_enrollment_run(filename):
	section_enrollments = list()
	with open(filename, 'r') as f:
		for line in f:
			enrollment = json.loads(line)
			try:
				metadata = fetch_course_metadata(enrollment['crn'], 2016, 1)
			except TypeError:
				continue
			enrollment.update(metadata)
			section_enrollments.append(enrollment)

	#unique courses
	course_enrollments = list()
	for section in section_enrollments:
		course_found = False
		for course in course_enrollments: # 
			if course['number'] == section['number'] and course['subject'] == section['subject']:
				course['available_seats'] += section['available_seats']
				course['max_enrollment'] += section['max_enrollment']
				course_found = True
		if not course_found:
			course_enrollments.append(section)
		# no matches -> add entire section to course_enrollments
	return course_enrollments