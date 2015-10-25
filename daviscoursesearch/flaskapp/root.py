from collections import OrderedDict
from flask import Flask, render_template, request, redirect, session, url_for
from .models.interface import dbi
from .utils.student_utils import handle_transcript, units_completed_by_ge_area, user_id_by_email, user_meta_by_id
from .utils.course_utils import courses_for_search_query
from ..common.config import secret_key
from ..common import constants as const
import urllib.parse
import math

app = Flask(__name__)
app.debug = True
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)
app.secret_key = secret_key

@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def catch_all(path):
    if 'user_id' not in session:
        session['user_id'] = 1

@app.route("/")
def home():
    return render_template('index.html')

@app.route('/logout')
def logout():
    session.pop('user_id')
    return redirect(url_for('home'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'GET':
        if 'user_id' not in session:
            return render_template('login.html')
    else:
        email = request.form['email']
        user_id = user_id_by_email(email)
        # TODO handle when user_id is None
        session['user_id'] = user_id

    return redirect(url_for('profile'))

@app.route("/search")
def search():
    page = request.args.get('page', 1)
    request_args = request.args.to_dict()
    if not 'term_year' in request_args:
        request_args['term_year'], request_args['term_month'] = const.ACTIVE_TERM
    courses, count = courses_for_search_query(request_args, session.get('user_id', None), page=int(page))
    for course in courses:
        course['url'] = url_for('course', term_year=course['term_year'], session=course['session'], crn=course['crn'])
    pages = [paginate_link(i + 1) for i in    
        range(math.ceil(count / const.COURSES_PER_PAGE))]
    return render_template('results.html', request_args=request_args, pages=pages, sessions=const.VALID_SESSIONS, active_term=const.ACTIVE_TERM, courses=courses)
    
@app.route('/course/<int:term_year>/<session>/<crn>')
def course(term_year=None, session=None, crn=None):
    term_month=None
    try:
        term_month = const.TERM_MONTH_BY_SESSION[session]
    except IndexError:
        # TODO return 400 bad req
        pass

    courses = dbi.get_courses(term_year=term_year, term_month=term_month, crn=crn)
    try:
        return render_template('course.html', course=next(courses))
    except StopIteration:
        # TODO return 404
        pass

@app.route('/transcript_upload', methods=['GET', 'POST'])
def transcript_upload():
    if request.method == 'GET':
        return render_template('transcript_upload.html')
    else:
        transcript = request.form['transcript']
        user_id = session['user_id']
        handle_transcript(user_id, transcript)
        return redirect(url_for('profile'))

def _progress_color(completion):
    if completion < 0.25:
        color = '#bc0000'
    elif completion < 0.5:
        color = '#ffa800'
    elif completion < 0.75:
        color = '#ccff00'
    elif completion < 1:
        color = '#90ff00'
    elif completion == 1:
        color = '#00ab00'   
    return color

@app.route("/profile")
def profile():
    if 'user_id' not in session:
        return redirect(url_for('login'))

    ge_req_progress = units_completed_by_ge_area(session['user_id'])
    
    for area, units in ge_req_progress.items():
        min_units = const.AREA_MINIMUMS[area]
        try:
            min_units = min_units[0]
        except TypeError:
            pass
        completion = float(units) / float(min_units)
        if completion > 1:
            completion = 1
        ge_req_progress[area] = {'units': units, 'min': min_units, 'completion': completion, 'color': _progress_color(completion)}

    ge_req_progress = [(k, v) for k, v in ge_req_progress.items()]
    sorted_progress = OrderedDict(sorted(ge_req_progress, key=lambda tup: tup[0]))

    user_meta = user_meta_by_id(session['user_id'])
    # add completiton ratio
    return render_template('profile.html', user_meta=user_meta, ge_req_progress=sorted_progress)

def paginate_link(page):
    query = urllib.parse.urlparse(request.url).query
    if query:
        args = dict(urllib.parse.parse_qsl(query))
        args['page'] = page
        return request.base_url + '?' + urllib.parse.urlencode(args)
    else:
        return request.url + '?page={}'.format(page)
