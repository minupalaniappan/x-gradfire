from davislib import Sisweb, Term
from daviscoursesearch.common.constants import SUBJECTS
import json
import os.path
import sys
import time


def display_enrollment_data(sw, term):
  for subject in SUBJECTS:
    courses = sw.course_query(term, subject=subject)
    for course in courses:
      enrollment_data = {
        'crn': course.crn,
        'timestamp': int(time.time()),
        'max_enrollment': course.max_enrollment,
        'available_seats': course.available_seats,
        'wl_capacity': course.wl_capacity,
        'wl_length': course.wl_length,
        'xl_capacity': course.xl_capacity,
        'xl_length': course.xl_length
      }
      print(json.dumps(enrollment_data))

def main():
  try:
    season, year = sys.argv[1:]
    year = int(year)
  except ValueError:
    print('Usage: scrape_enrollment_data.py term_season term_year')
    return

  try:
    credentials_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'credentials')
    username, password = open(credentials_path, 'r').read().split()
  except IOError as e:
    print(e)
    return
  except ValueError:
    print('Credentials file not of format: "{username} {password}"')
    return

  sw = Sisweb(username, password)
  display_enrollment_data(sw, Term(year, season))

if __name__ == '__main__':
  main()

