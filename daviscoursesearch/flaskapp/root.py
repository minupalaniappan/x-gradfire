from collections import OrderedDict
from datetime import datetime
from flask import Flask, abort, render_template, request, redirect, session, url_for, make_response
from functools import wraps
from .utils.instructor_utils import courses_taught_by_term, get_instructor_by_id
from .utils.student_utils import reset_password, verify_reset_code, send_reset_email, InvalidPasswordError, update_user, student_major_completion, resend_verification_email, set_user_is_verified, verification_code_for_user, add_user, verify_login, user_meta_by_id, handle_transcript, units_completed_by_ge_area, user_id_by_email, user_meta_by_id, user_is_admin, add_course_for_student, del_course_for_student, added_courses_for_student, update_session_token, verify_session, SignupError, get_all_users, InvalidTranscriptError
from .utils.course_utils import get_course_detail, stringify_course_for_json, alternative_sections_for_course
from .utils.search_utils import courses_and_sections_for_search, instructors_for_query
from .utils.major_utils import majors_by_id, add_major, update_major, remove_major, get_major_req_json, store_major_reqs
from .utils import utils
from ..common.config import secret_key, remember_me_expiration
from ..common import constants as const
from ..common.logging import exception_logger
import json
import urllib.parse
import math
import time

app = Flask(__name__)
app.debug = True
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)
app.secret_key = secret_key

@app.errorhandler(Exception)
def handle_exception(error):
    exception_logger.exception('{},{}'.format(request.url, session.get('user_id')))
    return render_template('errors/500.html'), 500

@app.before_request
def ensure_verified_session():
    if request.cookies.get('token') and request.cookies.get('user_id'):
        session['token'] = request.cookies['token']
        session['user_id'] = request.cookies['user_id']

    if not verify_session(session.get('user_id'), session.get('token')):
        session.clear()

def auth_required(func):
    @wraps(func)
    def verify_auth(*args, **kwargs):
        if not verify_session(session.get('user_id'), session.get('token')):
            session.clear()
            return redirect(url_for('login'))

        return func(*args, **kwargs)

    return verify_auth

def url_modify_keys(*kv_pairs):
    args = request.args.to_dict()
    for key, value in kv_pairs:
        args[key] = value
    return request.base_url + '?' + urllib.parse.urlencode(args)

def url_toggle_filter(filter_name, default=False):
    args = request.args.to_dict()
    if filter_name in args:
        del args[filter_name]
    else:
        if default:
            args[filter_name] = '0'
        else:
            args[filter_name] = '1'

    return request.base_url + '?' + urllib.parse.urlencode(args)

def template_context(user_meta=None, term_year=None, term_month=None):
    if term_year and term_month:
        session['term_year'], session['term_month'] = (term_year, int(term_month))
    elif 'term_year' in request.args and 'term_month' in request.args:
        session['term_year'], session['term_month'] = (request.args['term_year'], int(request.args['term_month']))
    elif not session.get('term_year'):
        session['term_year'], session['term_month'] = const.ACTIVE_TERM
    elif isinstance(session.get('term_month'), str): # Patch 1/30/16
        session['term_month'] = int(session.get('term_month'))

    user_id = session.get('user_id', 0)
    added_courses = added_courses_for_student(user_id, session['term_year'], session['term_month'])

    if not user_meta:
        user_meta = user_meta_by_id(user_id)

    try:
        user_meta['json'] = json.dumps(user_meta)
    except TypeError:
        pass

    return {
            'added_courses': added_courses,
            'user_meta': user_meta,
            'sessions': const.VALID_SESSIONS,
            'is_admin': user_is_admin(session.get('user_id')),
            'url_toggle_filter': url_toggle_filter,
            'time': int(time.time()),
            'term_session': const.TERM_SESSION_BY_MONTH[session['term_month']].title()
        }

@app.route("/")
def home():
    return render_template('index.html', **template_context())

@app.route("/admin/api/major_reqs_by_id")
@auth_required
def api_major_reqs_by_id():
    if user_is_admin(session.get('user_id')):
        return get_major_req_json(request.args.get('major_id'))

@app.route("/admin/api/store_major_reqs", methods=['POST'])
@auth_required
def api_store_major_reqs():
    if user_is_admin(session.get('user_id')):
        store_major_reqs(request.form['major_id'], request.form['major_req_json'])
        return 'success'

@app.route("/admin/")
@auth_required
def admin_home():
    if user_is_admin(session.get('user_id')):
        return render_template('admin/index.html', **template_context())

@app.route('/admin/users')
@auth_required
def admin_users():
    users = get_all_users()
    return render_template('admin/users.html', users=users, **template_context())

@app.route('/admin/user/<id>')
@auth_required
def admin_user_detail():
    return render_template('admin/user_detail.html')

@app.route("/admin/add_major", methods=['GET', 'POST'])
@auth_required
def admin_add_major():
    if user_is_admin(session.get('user_id')):
        if request.method == 'POST':
            if request.form.get('major_name'):
                if request.form.get('major_id_to_update'):
                    update_major(request.form['major_id_to_update'],
                        request.form['major_name'],
                        request.form['major_variant'])
                else:
                    add_major(request.form['major_name'],
                    request.form['major_variant'])
            else:
                # Remove
                remove_major(request.form['major_id_to_remove'])
        return render_template('admin/add_major.html',
            **template_context(), majors_by_id=majors_by_id())

@app.route("/admin/update_major_reqs")
@auth_required
def admin_major_reqs():
    if user_is_admin(session.get('user_id')):
        return render_template('admin/major_reqs.html',
            **template_context(), majors_by_id=majors_by_id(),
            subjects=const.SUBJECTS)
    else:
        abort(404)

def clear_session():
    session.clear()

    response = make_response(redirect(url_for('home')))
    response.set_cookie('token', value='', expires=0)

@app.route('/logout')
def logout():
    session.clear()

    response = make_response(redirect(url_for('home')))
    response.set_cookie('token', value='', expires=0)
    return response

def establish_user_session(user_id, response, remember_me=False):
    session.clear()
    session['user_id'] = user_id
    session['token'] = update_session_token(session['user_id'])

    if remember_me:
        response.set_cookie('token',
            value=session['token'],
            max_age=remember_me_expiration.total_seconds(),
            expires=datetime.now() + remember_me_expiration,
            secure=True)
        response.set_cookie('user_id',
            value=str(session['user_id']),
            max_age=remember_me_expiration.total_seconds(),
            expires=datetime.now() + remember_me_expiration,
            secure=True)
    else:
        response.set_cookie('token',
            value='',
            max_age=0,
            expires=0)
        response.set_cookie('user_id',
            value='',
            max_age=0,
            expires=0)
    return response

@app.route('/preferences', methods=['GET'])
@auth_required
def preferences_form():
    return render_template('user_settings.html', **template_context(), majors=majors_by_id())

@app.route('/preferences', methods=['POST'])
@auth_required
def handle_preferences():
    form_stripped = {k: v.strip() for k, v in request.form.items() if v.strip()}
    major_ids = [int(v) for k, v in form_stripped.items() if k.startswith('major_')]
    errors = None
    try:
        update_user(session.get('user_id'),
            majors=major_ids,
            current_password=form_stripped.get('current_password'),
            new_password=form_stripped.get('new_password'))
    except InvalidPasswordError:
        errors = ['Incorrect current password.']
    return render_template('user_settings.html', **template_context(), majors=majors_by_id(), errors=errors)

@app.route('/reset_password', methods=['GET', 'POST'])
def reset_password_form():
    user_id = request.args.get('id')
    reset_code = request.args.get('c')
    if not verify_reset_code(user_id, reset_code):
        return redirect(url_for('home'))

    if request.method == 'POST':
        return handle_reset_password(user_id)
    else:
        return render_template('reset_password.html', **template_context())

def handle_reset_password(user_id):
    password = request.form.get('password')
    password_confirm = request.form.get('password_confirm')

    try:
        reset_password(user_id, password, password_confirm)
    except InvalidPasswordError as e:
        return render_template('reset_password.html', error=e, **template_context())

    return redirect(url_for('login'))

@app.route('/send_password_reset', methods=['GET'])
def send_password_reset_form():
    return render_template('send_password_reset.html', **template_context())

@app.route('/send_password_reset', methods=['POST'])
def handle_send_password_reset():
    user_email = request.form.get('email').strip()
    send_reset_email(user_email)

    return render_template('send_password_reset.html', sent=True, **template_context())

@app.route('/signup', methods=['GET'])
def signup_form(**kwargs):
    return render_template('signup.html', **template_context(), majors=majors_by_id(), **kwargs)

@app.route('/signup', methods=['POST'])
def handle_signup():
    form_stripped = {k: v.strip() for k, v in request.form.items() if v.strip()}
    major_ids = [int(v) for k, v in form_stripped.items() if k.startswith('major_')]
    try:
        user_id = add_user(form_stripped.get('email', ''), form_stripped.get('password', ''),
            form_stripped.get('name', ''), major_ids)
    except SignupError as e:
        return signup_form(errors=[str(e)])
    resp = make_response(redirect(url_for('transcript_upload')))
    return establish_user_session(user_id, resp)

@app.route('/verify_email', methods=['GET'])
def verify_email():
    user_id = request.args.get('user_id')
    stored_code = verification_code_for_user(user_id)
    if stored_code == request.args.get('code'):
        set_user_is_verified(user_id)
        return redirect(url_for('login', verified=1))
    else:
        return redirect(url_for('login', verified=0))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'GET':
        if 'user_id' not in session:
            return render_template('login.html', **template_context())
        else:
            if request.args.get('verified'):
                return redirect(url_for('profile', verified=1))
            else:
                return redirect(url_for('profile'))
    else:
        email = request.form['email']
        password = request.form['password']
        if verify_login(email, password):
            response = make_response(redirect(url_for('profile')))
            return establish_user_session(user_id_by_email(email), response,
                remember_me=request.form['remember_me'])
        else:
             return render_template('login.html', errors=['Incorrect email or password'], **template_context())

@app.route("/search")
def search():
    page = request.args.get('page', 1)
    request_args = request.args.to_dict()

    user_meta = user_meta_by_id(session.get('user_id'))
    instructors = instructors_for_query(request.args.get('q'))
    for idx, instructor_detail in enumerate(instructors):
        instr_id, name = instructor_detail
        instructors[idx] = (instr_id, name, url_for('instructor', instructor_id=instr_id))
    courses, courses_ge_areas = courses_and_sections_for_search(request_args, user_meta, instructors, page=int(page))
    term_year, term_month = (None, None)

    if courses:
        term_year = courses[0]['term_year']
        term_month = courses[0]['term_month']

    if len(courses) == 1 and not instructors:
        return redirect(courses[0]['url'])

    context = template_context()
    context['term_year'] = term_year
    if not context.get('term_session'):
        context['term_session'] = const.TERM_SESSION_BY_MONTH.get(term_month)

    if term_year and term_month:
        if (term_year, term_month) != const.ACTIVE_TERM:
            next_term_year, next_term_month = utils.next_term(term_year, term_month)
            context['next_term_link'] = url_modify_keys(('term_year', next_term_year), ('term_month', next_term_month))
        if (term_year, term_month) != const.LOWEST_TERM:
            prev_term_year, prev_term_month = utils.previous_term(term_year, term_month)
            context['prev_term_link'] = url_modify_keys(('term_year', prev_term_year), ('term_month', prev_term_month))

    return render_template('results.html',
        request_args=request_args,
        instructors=instructors,
        courses=courses,
        ge_codes_by_area={v: k for k, v in const.GE_AREAS_BY_OASIS_ABBRV.items()},
        courses_ge_areas=courses_ge_areas,
        **context)

def course_url_for_section(section):
    return url_for('course',
        term_year=section['term_year'],
        term_session=const.VALID_SESSIONS[section['term_month']],
        subject=section['subject'],
        number=section['number'])

@app.route('/course/<int:term_year>/<term_session>/<subject>/<number>')
def course(term_year=None, term_session=None, subject=None, number=None):
    term_month=None
    try:
        term_month = const.TERM_MONTH_BY_SESSION[term_session]
    except IndexError:
        # TODO return 400 bad req
        pass

    course_detail = get_course_detail(term_year=term_year, term_month=term_month, subject=subject.upper(), number=number.upper())
    course_detail['json'] = json.dumps(stringify_course_for_json(course_detail)).replace("'", "\\'")
    try:
        return render_template('course.html',
            course=course_detail,
            **template_context(term_year=term_year, term_month=term_month))
    except StopIteration:
        # TODO return 404
        pass

@app.route('/instructor/<int:instructor_id>')
def instructor(instructor_id=None):
    courses = courses_taught_by_term(instructor_id)
    instructor = get_instructor_by_id(instructor_id)

    return render_template('instructor.html', instructor=instructor, courses_by_term=courses, term_session_by_month=const.TERM_SESSION_BY_MONTH, **template_context())

@app.route('/api/add_course', methods=['POST'])
@auth_required
def add_course():
    course_id = request.form['course_id']
    user_id = session['user_id']
    add_course_for_student(user_id, course_id)
    return '1'

@app.route('/api/del_course', methods=['POST'])
@auth_required
def del_course():
    course_id = request.form['course_id']
    user_id = session['user_id']
    del_course_for_student(user_id, course_id)
    return '1'

@app.route('/transcript_upload', methods=['GET', 'POST'])
@auth_required
def transcript_upload():
    if request.method == 'GET':
        return render_template('transcript_upload.html', **template_context())
    else:
        transcript = request.form['transcript']
        user_id = session['user_id']
        try:
            handle_transcript(user_id, transcript)
        except InvalidTranscriptError:
            error = 'Error: no courses found in transcript.'
            return render_template('transcript_upload.html', errors=[error], **template_context())
            # TODO log me + transcript text
        return redirect(url_for('profile', ))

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
@auth_required
def profile():
    if request.args.get('resend_verification'):
        resend_verification_email(session['user_id'])
        return redirect(url_for('profile', resent_verification=1))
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


    major_progress_by_id = student_major_completion(session['user_id'])
    for major_id, progress in major_progress_by_id.items():
        completed, total = progress
        if total > 0:
            completion = completed / total
            if completion > 1:
                completion = 1
        else:
            completion = 0
        major_progress_by_id[major_id] = {'completed': completed, 'total': total, 'completion': completion, 'color': _progress_color(completion)}

    ge_req_progress = [(k, v) for k, v in ge_req_progress.items()]
    sorted_progress = OrderedDict(sorted(ge_req_progress, key=lambda tup: tup[0]))

    return render_template('profile.html', **template_context(),
        major_progress=major_progress_by_id,
        ge_req_progress=sorted_progress,
        major_progress_json=json.dumps(major_progress_by_id).replace("'", "\\'"),
        ge_progress_json=json.dumps(ge_req_progress).replace("'", "\\'"),
        course_url_for_section=course_url_for_section)

def paginate_link(page):
    query = urllib.parse.urlparse(request.url).query
    if query:
        args = dict(urllib.parse.parse_qsl(query))
        args['page'] = page
        return request.base_url + '?' + urllib.parse.urlencode(args)
    else:
        return request.url + '?page={}'.format(page)

@app.route('/schedule')
@auth_required
def schedule():
    context = template_context()

    for course in context['added_courses']['sections'].values():
        alt_sections = alternative_sections_for_course(course)
        alt_sections = [stringify_course_for_json(section) for section in alt_sections]
        course['alt_sections'] = alt_sections
        for meeting in course['meetings']:
            meeting['conflicts_by_day'] = {day: list() for day in const.SCHEDULE_DAYS} # for JS

    context['added_courses']['json'] = json.dumps(stringify_course_for_json(context['added_courses'])).replace("'", "\\'")
    context['period_minutes'] = 30
    context['schedule_days'] = const.SCHEDULE_DAYS
    section_list = context['added_courses']['sections'].values()

    return render_template('schedule.html', days=json.dumps(const.SCHEDULE_DAYS), **context)

@app.route('/sitemap')
def sitemap():
    term_range = list(utils.term_range(const.LOWEST_TERM, const.ACTIVE_TERM))
    term_range.reverse()

    return render_template('sitemap.html',
        terms=term_range,
        term_sessions_by_month=const.TERM_SESSION_BY_MONTH,
        **template_context())

@app.route('/subjects/<int:term_year>/<term_session>')
def subjects_for_term(term_year, term_session):
    return render_template('subjects_for_term.html',
        subjects=const.SUBJECT_CODES_BY_NAME,
        subject_term_year=term_year,
        subject_term_session=term_session,
        **template_context())
