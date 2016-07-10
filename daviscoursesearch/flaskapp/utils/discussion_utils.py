from .db_utils import conn as db_conn
from .student_utils import is_user_verified
import html
import json
import psycopg2
from datetime import datetime
#import dateutil.parser

class DuplicateSubmissionError(Exception):
    pass

class LimitOneError(Exception):
    pass

class UnverifiedUserError(Exception):
    pass

def convert_timestamps(question):
    # str->datetime on timestamps for questions and answers
    # 2016-05-09 16:33:56.096404
    question['timestamp'] = datetime.strptime(question['timestamp'], '%Y-%m-%dT%H:%M:%S.%f')
    #question['timestamp'] = dateutil.parser.parse(question['timestamp']) # fix to avoid using the T in the format
    for answer in question['answers']:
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
        question['user_answered'] = True
    else:
        question['user_answered'] = False

    return question

def questions_from_completed_courses(courses, user_id):
    cur = db_conn.cursor()
    questions = list()
    for course in courses:
        if not course.get('subject'):
            continue

        cur.execute("""SELECT id, question, coalesce((select coalesce(sum(max_enrollment), 0)
         from courses
                where subject = q.subject and number = q.number
                AND subject != 'PHE' and number != '001'
                group by subject, number, term_year, term_month
                order by term_year desc, term_month desc limit 1), 0),
                (EXISTS (SELECT id FROM course_answers a
                WHERE a.question_id = q.id
                    AND a.user_id = %s)) user_voted
            FROM course_questions q
            LEFT JOIN course_votes ON question_id = q.id
            WHERE subject = %s AND number = %s
            GROUP BY q.id
            ORDER BY (select coalesce(sum(max_enrollment), 0) from courses
                where subject = 'ECS' and number = '020'
                group by subject, number, term_year, term_month
                order by term_year desc, term_month desc limit 1), sum(vote)""",
            (user_id, course['subject'], course['number']))
        question = cur.fetchone()
        if not question:
            # No available question or user has already answered
            continue
        questionId, questionText, courseEnrollment, userVoted = question
        questions.append({
            'questionId': questionId,
            'questionText': questionText,
            'subject': course['subject'],
            'number': course['number'],
            'courseEnrollment': courseEnrollment,
            'userVoted': userVoted})
    questions = sorted(questions, key=lambda q: q['courseEnrollment'], reverse=True)
    for q in questions:
        del q['courseEnrollment']

    return questions

def questions_and_answers_for_course(subject, number, user_id):
    cur = db_conn.cursor()
    cur.execute("""select row_to_json(question_and_answers) as questions from
        (select q.*, sum(vote) votes,  (%s = ANY(array_agg(votes.user_id))) user_voted, students.name asker, students.role as role_desc,
        (select coalesce(json_agg(ans), '{ }') from (select a.*, students.name answerer, students.role, students.role as role_desc,
            (%s = ANY(array_agg(voters.id))) user_voted,
            array_remove(array_agg(CASE WHEN voters.role != 'student' AND voters.id != a.user_id THEN voters.name ELSE null END), null) endorsements, sum(vote) votes
            from course_answers a
            join students on students.id = a.user_id
            join course_votes votes on votes.answer_id = a.id
            left join students voters on voters.id = votes.user_id
            where a.question_id = q.id and NOT a.deleted
            group by a.id, students.id
            ORDER BY students.role = 'student', sum(vote)) as ans) as answers
        from course_questions as q
        left join course_votes votes on votes.question_id = q.id
        left join students on students.id = q.user_id
        WHERE q.subject = %s AND q.number = %s AND NOT q.deleted
        group by q.id, students.id
        ORDER BY votable, votes DESC, timestamp DESC) question_and_answers;""", (user_id, user_id, subject, number))

    questions = [convert_timestamps(question[0]) for question in cur.fetchall()]
    questions = [escape_user_content(question) for question in questions]
    questions = [add_user_answered(question, user_id) for question in questions]

    return questions

def store_question(subject, number, term_year, term_month, question, user_id):
    if not is_user_verified(user_id):
        raise UnverifiedUserError()

    cur = db_conn.cursor()
    try:
        cur.execute("""INSERT INTO course_questions (user_id, question, subject, number, term_year, term_month)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id""", (user_id, question.strip(), subject, number, term_year, term_month))
    except psycopg2.IntegrityError as e:
        print(e)
        raise DuplicateSubmissionError()

    q_id = cur.fetchone()
    cur.execute("INSERT INTO course_votes (user_id, question_id, vote) VALUES (%s, %s, %s)",
        (user_id, q_id, 1))

    return q_id[0]


def store_answer(question_id, user_id, answer):
    if not is_user_verified(user_id):
        raise UnverifiedUserError()

    cur = db_conn.cursor()
    try:
        cur.execute("INSERT INTO course_answers (user_id, question_id, answer) VALUES (%s, %s, %s) RETURNING id",
            (user_id, question_id, answer.strip()))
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
