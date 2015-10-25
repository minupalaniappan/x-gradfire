from collections import OrderedDict
from flask import Flask, render_template, request, redirect, session, url_for
from .models.interface import dbi
from .utils.student_utils import handle_transcript, units_completed_by_ge_area, user_id_by_email
from .utils.course_utils import courses_for_search_query
from ..common.config import secret_key
from ..common import constants as const

app = Flask(__name__)
app.debug = True
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)
app.secret_key = secret_key

TERM_MONTH_BY_SESSION = {
    'fall': 10,
    'fall_semester': 9,
    'summer_session_2': 7, 
    'summer_special': 6,
    'summer_session_1': 5,
    'spring': 3,
    'spring_semester': 2,
    'winter': 1
}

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
def search_response():
    courses = courses_for_search_query(request.args, session.get('user_id', None))
    for course in courses:
        course['url'] = url_for('course', term_year=course['term_year'], session=course['session'], crn=course['crn'])
    return render_template('results.html', courses=courses)
    
@app.route('/course/<int:term_year>/<session>/<crn>')
def course(term_year=None, session=None, crn=None):
    term_month=None
    try:
        term_month = TERM_MONTH_BY_SESSION[session]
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


@app.route("/profile")
def profile():
    if 'user_id' not in session:
        return redirect(url_for('login'))

    ge_req_progress = units_completed_by_ge_area(session['user_id'])
    ge_req_progress = [(k, v) for k, v in ge_req_progress.items()]
    
    sorted_progress = OrderedDict(sorted(ge_req_progress, key=lambda tup: tup[0]))
    return render_template('profile.html', area_minimums=const.AREA_MINIMUMS, ge_req_progress=sorted_progress)

