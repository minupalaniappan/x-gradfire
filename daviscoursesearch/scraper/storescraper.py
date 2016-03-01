import requests
from bs4 import BeautifulSoup
from ..flaskapp.utils.db_utils import conn as db_conn
import logging
import psycopg2
import re

STORE_ENDPOINT = "http://ucdavisstores.com/SelectCourses.aspx"
# http://ucdavisstores.com/SelectCourses.aspx?src=2&type=2&stoid=192&trm=Spring%2016&cid=49592

class TextbooksTbdError(Exception):
  pass

def isbns_for_course(term, crn):
  params = {
    'src': 2,
    'type': 2,
    'stoid': 192,
    'trm': '{}%{}'.format(str(term.session).split()[0], term.year),
    'cid': crn
  }
  s = requests.Session()
  req = requests.Request('GET', STORE_ENDPOINT, params=params).prepare()
  req.url = req.url.replace('%25', '%')
  resp = s.send(req)

  soup = BeautifulSoup(resp.text, 'html.parser')
  page_texts = [span.text for span in soup.find_all()]

  if any(re.match("Textbook requirements have not yet been determined for this course.", text.strip())  for text in page_texts):
    raise TextbooksTbdError()

  if any(re.match("No Unique IDs match your search request.", text.strip()) for text in page_texts):
    raise TextbooksTbdError()

  isbn_elements = soup.find_all('span', {'class': 'isbn'})
  isbns = list()

  for isbn_ele in isbn_elements:
    # removes bogus hidden text from isbn element.
    # "<h1 class="hidden">bogus</h1>" is literally placed in between the isbn numbers..
    isbn = ''.join([text for text in isbn_ele.contents if isinstance(text, str) and text.isdigit()])
    isbns.append(isbn)

  if not isbns:
    raise TextbooksTbdError()

  return isbns

def scrape_unknown_isbns_for_stored_term(term):
  cur = db_conn.cursor()
  cur.execute("""SELECT id, crn FROM courses WHERE term_year = %s AND term_month = %s
    AND required_materials_scraped = false AND length(crn) = 5""",
    (term.year, term.session.value))

  courses = cur.fetchall()
  for course_id, crn in courses:
    try:
      isbns = isbns_for_course(term, crn)
    except TextbooksTbdError:
      continue
    print(crn, isbns)
    cur.execute("UPDATE courses SET required_materials_scraped = true WHERE id = %s", (course_id,))
    for isbn in isbns:
      try:
        cur.execute("INSERT INTO courses_textbooks (course_id, isbn) VALUES (%s, %s)", (course_id, isbn))
      except psycopg2.IntegrityError:
        pass