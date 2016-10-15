from collections import OrderedDict
from datetime import datetime
from flask import Flask, abort, render_template, request, redirect, session, url_for, make_response
from functools import wraps
from .utils.course_utils import get_course_detail, alternative_sections_for_course, course_metadata_for_term, subjectsWithPrequisitesForTerm
from .utils.instructor_utils import courses_taught_by_term, instructor_name_for_id, most_taught_subject, teaching_since
from .utils.student_utils import reset_password, verify_reset_code, send_reset_email, InvalidPasswordError, update_user, student_major_completion, resend_verification_email, set_user_is_verified, verification_code_for_user, add_user, verify_login, user_meta_by_id, handle_transcript, user_id_by_email, user_meta_by_id, user_is_admin, add_course_for_student, del_course_for_student, added_courses_for_student, update_session_token, verify_session, SignupError, get_all_users, InvalidTranscriptError, impacted_areas_for_course, ge_completion_by_area, major_completion_by_major_id, completed_courses_and_urls, user_progress_is_current, remove_session_token, ical_from_added_courses
from .utils.discussion_utils import questions_and_answers_for_course, store_answer, store_question, add_vote, DuplicateSubmissionError, LimitOneError, UnverifiedUserError, deleteQuestion, deleteAnswer, questions_from_completed_courses
from .utils.search_utils import courses_and_sections_for_search, instructors_for_query
from .utils.major_utils import majors_by_id, add_major, update_major, remove_major, get_major_req_json, store_major_reqs, get_major_detail
from .utils.prereq_utils import store_prereq_json
from .utils import utils
from ..common.config import secret_key, remember_me_expiration, intercom_secret_key
from ..common import config
from ..common import constants as const
from ..common.logging import exception_logger, slack_log_exception, log_js_exception
from itertools import chain
import copy
import json
import urllib.parse
import math
import time

app = Flask(__name__)
app.debug = (config.host != '0.0.0.0')
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)
app.secret_key = secret_key

@app.route('/')
def home():
    return render_template('downpage.html')

@app.errorhandler(404)
def page_not_found(e):
    # your processing here
    return redirect('', 302)