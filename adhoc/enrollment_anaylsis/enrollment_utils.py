import json
import os
import psycopg2
import psycopg2.extras
conn = psycopg2.connect("dbname=davis_course_search user=dcs")

def course_enrollments_per_run(directoryname):
  course_enrollments = list()
  os.chdir(directoryname)
  files = list(filter(lambda f: f.startswith('run-') and not f.endswith('.err'), os.listdir('.')))
  dir_count = len(files)

  for idx, f in enumerate(files):
    print('{}/{} -- {}'.format(idx, dir_count, f), flush=True)
    try:
      course_enrollments.append(course_enrollments_from_runfile(f))
    except json.decoder.JSONDecodeError:
      pass

  return course_enrollments

METADATA_CACHE = dict()
def fetch_course_metadata(crn, term_year, term_month):
  cached_metadata = METADATA_CACHE.get((crn, term_year, term_month))
  if cached_metadata:
    return cached_metadata
  else:
    cur = conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cur.execute("SELECT subject, number, max_enrollment FROM courses WHERE crn=%s AND term_year=%s AND term_month=%s", (crn, term_year, term_month))
    metadata = dict(cur.fetchone())
    METADATA_CACHE[(crn, term_year, term_month)] = metadata
    return metadata

def course_enrollments_from_runfile(filename):
  section_enrollments = list()
  with open(filename, 'r') as f:
    for line in f:
      enrollment = json.loads(line)
      try:
        metadata = fetch_course_metadata(enrollment['crn'], 2016, 1)
      except TypeError as e:
        continue
      enrollment.update(metadata)
      for k, v in enrollment.items():
        if isinstance(v, str) and v.isdigit():
          enrollment[k] = int(v)

      section_enrollments.append(enrollment)

  #unique courses
  course_enrollments_by_subject = dict()
  for section in section_enrollments:
    enrlmnt_by_subject = course_enrollments_by_subject.get(section['subject'])
    if enrlmnt_by_subject:
      course = enrlmnt_by_subject.get(section['number'])
      if course:
        course['available_seats'] += section['available_seats']
        try:
          course['max_enrollment'] += section['max_enrollment']
        except TypeError:
          pass
      else:
        enrlmnt_by_subject[section['number']] = section
    else:
      course_enrollments_by_subject[section['subject']] = {section['number']: section}

  return course_enrollments_by_subject