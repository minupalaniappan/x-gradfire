from davislib import Term
from ..common.constants import GRADE_ORDER_BY_LETTER
from ..flaskapp.utils.db_utils import conn as db_conn
import sys
import psycopg2
import csv

def populate_grades(csv_rows):
  cur = db_conn.cursor()
  for row in csv_rows:
    season, _, year = row['TERM'].split()
    term = Term(int(year), season.lower())
    grade_order = GRADE_ORDER_BY_LETTER.get(row['GRADE'])
    try:
      cur.execute("""INSERT INTO courses_grades (term_year, term_month, subject, number, title, instructor, letter, count, grade_order, instructor_id)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s,
          (SELECT id FROM instructors, plainto_tsquery(%s) query ORDER BY ts_rank(name_tsv, query) DESC LIMIT 1))""",
        (term.year, term.session.value, row['SUBJECT'], row['COURSE NUMBER'], row['COURSE TITLE'], row['INSTRUCTOR'], row['GRADE'], row['COUNT'], grade_order,
          row['INSTRUCTOR']))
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