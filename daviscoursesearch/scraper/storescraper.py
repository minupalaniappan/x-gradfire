import requests
from bs4 import BeautifulSoup
from ..flaskapp.utils.db_utils import conn as db_conn
import psycopg2

STORE_ENDPOINT = "http://ucdavisstores.com/SelectCourses.aspx"

def isbns_for_course(term, crn):
  params = {
    'src': 2,
    'type': 2,
    'stoid': 192,
    'trm': '{}%{}'.format(str(term.session).split()[0], term.year),
    'cid': crn
  }
  resp = requests.get(STORE_ENDPOINT, params=params)
  soup = BeautifulSoup(resp.text, 'html.parser')
  isbn_elements = soup.find_all('span', {'class': 'isbn'})
  isbns = list()
  for isbn_ele in isbn_elements:
    # removes bogus hidden text from isbn element.
    # "<h1 class="hidden">bogus</h1>" is literally placed in between the isbn numbers..
    isbn = ''.join([text for text in isbn_ele.contents if isinstance(text, str) and text.isdigit()])
    isbns.append(isbn)

  return isbns

def store_course_isbns(term, update=False):
  cur = db_conn.cursor()
  cur.execute("SELECT id, crn FROM courses WHERE term_year = %s and term_month = %s", (term.year, term.session.value))
  courses = cur.fetchall()
  for course_id, crn in courses:
    isbns = isbns_for_course(term, crn)
    print(crn, isbns)
    for isbn in isbns:
      try:
        cur.execute("INSERT INTO courses_textbooks (course_id, isbn) VALUES (%s, %s)", (course_id, isbn))
      except psycopg2.IntegrityError:
        pass