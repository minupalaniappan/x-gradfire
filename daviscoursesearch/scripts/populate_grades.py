from davislib import Term
from ..flaskapp.utils.db_utils import conn as db_conn
import sys
import psycopg2
import csv

GRADE_ORDER_BY_LETTER = {
  'A+': 1,
  'A': 2,
  'A-': 3,
  'B+': 4,
  'B': 5,
  'B-': 6,
  'C+': 7,
  'C': 8,
  'C-': 9,
  'D+': 10,
  'D': 11,
  'D-': 12,
  'F': 13,
  'P': 14,
  'NP': 15
}
def populate_grades(csv_rows):
  cur = db_conn.cursor()
  for row in csv_rows:
    season, _, year = row['TERM'].split()
    term = Term(int(year), season.lower())
    grade_order = GRADE_ORDER_BY_LETTER.get(row['GRADE'])

    try:
      cur.execute("""INSERT INTO courses_grades (term_year, term_month, subject, number, title, instructor, letter, count, grade_order)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
        (term.year, term.session.value, row['SUBJECT'], row['COURSE NUMBER'], row['COURSE TITLE'], row['INSTRUCTOR'], row['GRADE'], row['COUNT'], grade_order))
    except psycopg2.IntegrityError:
      pass

def normalize_row(row):
  for key, value in row.copy().items():
    del row[key]
    row[key.strip()] = value.strip()

  return row

def main():
  try:
    grade_file = sys.argv[1]
  except IndexError:
    print('Usage: populate_grades.py path_to_grade')
    return

  with open(grade_file, 'r') as f:
    reader = csv.DictReader(f)
    populate_grades(map(normalize_row, reader))

if __name__ == '__main__':
  main()