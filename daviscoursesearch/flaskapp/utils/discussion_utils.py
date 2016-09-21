from .db_utils import conn as db_conn
from .student_utils import is_user_verified
import html
import json
import psycopg2
from datetime import datetime
from flask import url_for
#import dateutil.parser

class DuplicateSubmissionError(Exception):
    pass

class LimitOneError(Exception):
    pass

class UnverifiedUserError(Exception):
    pass

def discourseTeamUserId():
    cur = db_conn.cursor()
    cur.execute("SELECT id FROM students WHERE email = 'team@ucdiscourse.com'")

    return cur.fetchone()[0]

def convert_timestamps(question):
    # str->datetime on timestamps for questions and answers
    # 2016-05-09 16:33:56.096404
    question['timestamp'] = datetime.strptime(question['timestamp'], '%Y-%m-%dT%H:%M:%S.%f')
    #question['timestamp'] = dateutil.parser.parse(question['timestamp']) # fix to avoid using the T in the format
    for answer in question.get('answers', []):
        answer['timestamp'] = datetime.strptime(answer['timestamp'], '%Y-%m-%dT%H:%M:%S.%f')

    return question

def escape_user_content(question):
    if not isinstance(question, dict):
        return question

    for k, v in question.items():
        if isinstance(v, str):
            question[k] = html.escape(v)
        elif isinstance(v, list):
            for item in v:
                escape_user_content(item)

    return question

def add_user_answered(question, user_id):
    if any(answer['user_id'] == user_id for answer in question['answers']):
        question['userAnswered'] = True
    else:
        question['userAnswered'] = False

    return question

def url_for_question(question):
  return url_for('question_thread',
                  subject=question['subject'],
                  number=question['number'],
                  question_id=question['id'])

def url_for_answer(answer, subject, number):
  return url_for('answer',
                  subject=subject,
                  number=number,
                  question_id=answer['question_id'],
                  answer_id=answer['id'])

def add_url_to_question(question):
    question['url'] = url_for_question(question)
    for answer in question.get('answers', []):
        answer['url'] = url_for_answer(answer, question['subject'], question['number'])
    return question

def questions_from_completed_courses(courses, user_id):
    cur = db_conn.cursor()
    questions = list()
    for course in courses:
        if not course.get('subject'):
            continue
        questions += questions_and_answers_for_course(course['subject'], course['number'], user_id)

    return questions

def _subjectNumberPairsForCourses(courses):
 return ['{0} {1}'.format(course['subject'], course['number']) for course in courses]

def questionsAskedByUser(user_id):
    q = """select row_to_json(question_row) as questions FROM (select q.*, coalesce(sum(vote), 0) votes, true is_owner
            FROM course_questions AS q
            LEFT JOIN course_votes votes on votes.question_id = q.id
            WHERE q.user_id = %s
            GROUP BY q.id) as question_row;
        """
    cur = db_conn.cursor()
    cur.execute(q, (user_id,))

    questions = [convert_timestamps(question[0]) for question in cur.fetchall()]
    questions = [escape_user_content(question) for question in questions]
    questions = [add_url_to_question(question) for question in questions]
    return questions

def answersGivenByUser(user_id):
    query = """
            select coalesce(json_agg(ans), '[ ]') from (select a.*, students.name answerer, students.role, students.role as role_desc,
            (%s = ANY(array_agg(voters.id))) user_voted,
                array_remove(array_agg(CASE WHEN
                    voters.role != 'student' AND voters.id != a.user_id
                    THEN voters.name
                    ELSE null END), null) endorsements,
                q.question question,
                q.subject subject,
                q.number number,
                coalesce(sum(vote), 0) votes,
                true is_owner
            from course_answers a
            join students on students.id = a.user_id
            join course_votes votes on votes.answer_id = a.id
            left join students voters on voters.id = votes.user_id
            left join course_questions q on q.id = a.question_id
            where a.user_id = %s
                AND NOT a.deleted
            group by a.id, students.id, q.id
            ORDER BY students.role = 'student', sum(vote)) as ans
    """
    cur = db_conn.cursor()
    cur.execute(query, (user_id, user_id))

    answers = cur.fetchone()[0]
    for answer in answers:
        convert_timestamps(answer)
        answer['url'] = url_for_answer(answer)

    return answers

def add_answer_count(question):
    question['answer_count'] = len(question['answers'])

    return question

def question_query_for_user_id(user_id, filter_sql_and_values, sort='recent', limit='ALL', offset=0):
    """
    Parameters
    user_id
    filter_sql_and_values tuple of (sql (str), values (list))
    """
    try:
        filter_sql = filter_sql_and_values[0]
        values = filter_sql_and_values[1:]
    except ValueError:
        filter_sql = filter_sql_and_values
        values = []

    sortFields = SORT_FIELDS_BY_TYPE[sort]
    query = """select row_to_json(question_and_answers) as questions from
        (select q.*, coalesce(sum(vote), 0) votes,  (%s = ANY(array_agg(votes.user_id))) user_voted, students.name asker, students.role as role_desc,
        (%s = q.user_id) is_owner,
        (EXISTS (SELECT 1 FROM users_saved_questions saved WHERE saved.user_id = %s AND saved.question_id = q.id)) is_saved,
        (select coalesce(json_agg(ans), '[ ]') from (select a.*, students.name answerer, students.role, students.role as role_desc,
            (%s = ANY(array_agg(voters.id))) user_voted,
            array_remove(array_agg(CASE WHEN voters.role != 'student' AND voters.id != a.user_id THEN voters.name ELSE null END), null) endorsements,
            coalesce(sum(vote), 0) votes,
            (a.user_id = %s) is_owner
            from course_answers a
            join students on students.id = a.user_id
            left join course_votes votes on votes.answer_id = a.id
            left join students voters on voters.id = votes.user_id
            where a.question_id = q.id and NOT a.deleted
            group by a.id, students.id
            ORDER BY students.role = 'student', sum(vote)) as ans) as answers
        from course_questions as q
        left join course_votes votes on votes.question_id = q.id
        left join students on students.id = q.user_id
        WHERE {} AND NOT q.deleted
        group by q.id, students.id
        ORDER BY {}) question_and_answers
        LIMIT {} OFFSET {};""".format(filter_sql, sortFields, limit, offset)

    return (query, (user_id, user_id, user_id, user_id, user_id, *values))

SORT_FIELDS_BY_TYPE = {
    'recent': 'timestamp DESC',
    'votes': 'votable, votes DESC NULLS LAST, timestamp DESC',
    'answers': 'json_array_length(answers), timestamp DESC'
}

def questions_and_answers_for_courses(courses, user_id, sort='recent', limit='ALL', offset=0):
    # TODO add title as another dimension here to allow PE courses...

    subjectNumberPairs = _subjectNumberPairsForCourses(courses)
    q, values = question_query_for_user_id(user_id, ("(q.subject || ' ' || q.number) = ANY(%s)", subjectNumberPairs), sort=sort, limit=limit, offset=offset)
    cur = db_conn.cursor()
    cur.execute(q, values)

    return transformQuestionRows(cur.fetchall(), user_id)

def questions_and_answers_for_subject(subject, user_id, sort='recent', limit='ALL', offset=0):
    q, values = question_query_for_user_id(user_id, ('q.subject = %s', subject), sort=sort, limit=limit, offset=offset)

    cur = db_conn.cursor()
    cur.execute(q, values)

    return transformQuestionRows(cur.fetchall(), user_id)

def transformQuestionRows(questions, userId):
    questions = [convert_timestamps(question[0]) for question in questions]
    questions = [escape_user_content(question) for question in questions]
    questions = [add_user_answered(question, userId) for question in questions]
    questions = [add_url_to_question(question) for question in questions]
    questions = map(add_answer_count, questions)

    return list(questions)

def answers_for_courses(courses, user_id):
    q = """select coalesce(json_agg(ans), '[ ]') from (select a.*, students.name answerer, students.role, students.role as role_desc,
            (%s = ANY(array_agg(voters.id))) user_voted,
                array_remove(array_agg(CASE WHEN
                    voters.role != 0'student' AND voters.id != a.user_id
                    THEN voters.name
                    ELSE null END), null) endorsements,
                coalesce(sum(vote), 0) votes,
                q.question question,
                q.subject subject,
                q.number number,
                (a.user_id = %s) is_owner
            from course_answers a
            join students on students.id = a.user_id
            join course_votes votes on votes.answer_id = a.id
            left join students voters on voters.id = votes.user_id
            left join course_questions q on q.id = a.question_id
            where (q.subject || ' ' || q.number) = ANY(%s)
                AND NOT a.deleted
            group by a.id, students.id, q.id
            ORDER BY students.role = 'student', sum(vote)) as ans"""
    cur = db_conn.cursor()
    subjectNumberPairs = _subjectNumberPairsForCourses(courses)
    cur.execute(q, (user_id, user_id, subjectNumberPairs))

    return cur.fetchone()[0]

def questions_and_answers_for_course(subject, number, user_id):
    return questions_and_answers_for_courses([{'subject': subject, 'number': number}], user_id)

def saved_questions_for_user(user_id):
    query, values = question_query_for_user_id(user_id, ('q.user_id = %s', user_id))
    print (query, values)
    cur = db_conn.cursor()
    cur.execute(query, values)
    return transformQuestionRows(cur.fetchall(), user_id)

def store_question(subject, number, term_year, term_month, question, user_id):
    if not is_user_verified(user_id):
        raise UnverifiedUserError()

    cur = db_conn.cursor()
    try:
        cur.execute("""INSERT INTO course_questions AS q (user_id, question, subject, number, term_year, term_month)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING
            (select row_to_json(t) from (
                select
                q.*,
                1 votes,
                true user_voted,
                true is_owner,
                '[]'::json answers) as t)
            """, (user_id, html.escape(question.strip()), subject, number, term_year, term_month))

    except psycopg2.IntegrityError as e:
        print(e)
        raise DuplicateSubmissionError()

    question = cur.fetchone()[0]
    cur.execute("INSERT INTO course_votes (user_id, question_id, vote) VALUES (%s, %s, %s)",
        (user_id, question['id'], 1))

    return question


def store_answer(question_id, user_id, answer):
    if not is_user_verified(user_id):
        raise UnverifiedUserError()

    cur = db_conn.cursor()
    try:
        cur.execute("INSERT INTO course_answers (user_id, question_id, answer) VALUES (%s, %s, %s) RETURNING id",
            (user_id, question_id, html.escape(answer.strip())))
    except psycopg2.IntegrityError:
        raise LimitOneError()

    a_id = cur.fetchone()
    cur.execute("INSERT INTO course_votes (user_id, answer_id, vote) VALUES (%s, %s, %s)",
        (user_id, a_id, 1))

    return a_id[0]

def add_vote(user_id, item_id, item_type):
    cur = db_conn.cursor()
    question_id, answer_id = (None, None)
    if item_type == 'question':
        question_id = item_id
    else:
        answer_id = item_id

    cur.execute("INSERT INTO course_votes (user_id, question_id, answer_id, vote) VALUES (%s, %s, %s, %s)",
        (user_id, question_id, answer_id, 1))

def saveQuestion(user_id, question_id):
    cur = db_conn.cursor()
    cur.execute("INSERT INTO users_saved_questions (user_id, question_id) VALUES (%s, %s)",
        (user_id, question_id))

def deleteQuestion(user_id, question_id):
    cur = db_conn.cursor()
    try:
        cur.execute("UPDATE course_questions SET deleted = true WHERE user_id = %s AND id = %s", (user_id, question_id))
    except psycopg2.IntegrityError:
        cur.execute("DELETE FROM course_questions WHERE id = %s AND user_id = %s", (question_id, user_id))

def deleteAnswer(user_id, answer_id):
    cur = db_conn.cursor()
    try:
        cur.execute("UPDATE course_answers SET deleted = true WHERE user_id = %s AND id = %s", (user_id, answer_id))
    except psycopg2.IntegrityError:
        cur.execute("DELETE FROM course_answers WHERE id = %s AND user_id = %s", (answer_id, user_id))
