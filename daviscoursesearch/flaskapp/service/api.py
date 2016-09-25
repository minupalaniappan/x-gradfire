from ..utils import discussion_utils, search_utils, student_utils, utils, course_utils
from ...common import tokenizer, constants
from flask import url_for
from itertools import product, chain
import json

SUCCESS = json.dumps({"success": 1})
def saveQuestion(user_id, question_id):
  discussion_utils.saveQuestion(user_id, question_id)
  return SUCCESS

"""
subject code
subjects
course number

to impl:
subject name
instructor
ge area
"""
def courseSuggestionsFromSubjectsAndTokens(subjectCodes, tokens):
    courseNumbers = [token.normalized_value.lstrip('0') for token in tokens if token.type == 'course_number']
    courseCombs = product(subjectCodes, courseNumbers)
    courseCombs = map(lambda course: course_utils.coursesStartingWithNumber(course[0], course[1]), courseCombs)
    courseCombs = chain.from_iterable(courseCombs)
    courses = [' '.join([subject, number.lstrip('0')]) for subject, number in courseCombs]
    return [{'type': 'course', 'name': course, 'key': course.replace(' ', '_'), 'url': url_for('search', q=course)} for course in courses]

def subjectCodesFromQuery(query, tokens):
    subject_codes_from_tokens = [token.normalized_value for token in tokens if token.type == 'subject_code']
    subject_codes_from_kw, _ = search_utils.subject_candidates_for_keywords(query.split())
    subject_codes_from_kw = list(subject_codes_from_kw)

    return list(set(subject_codes_from_tokens + subject_codes_from_kw))

def subjectSuggestionsFromCodes(subject_codes):
    return [{'type': 'subject', 'name': constants.SUBJECT_NAMES_BY_CODE[code], 'key': code, 'url': url_for('search', q=code)} for code in subject_codes]

SUGGESTION_COUNT = 5
def autocompleteCourse(query):
    """
    Returns list of autocomplete suggestions
    Each suggestion is a dictionary with keys:
        type: One of ['subject', 'course', 'instructor']
        name: Pretty representation
        key: Key for react component / ID
        url: Link to content
    """
    tokens = tokenizer.tokenize(query)
    subjectCodes = subjectCodesFromQuery(query, tokens)

    subjectSuggestions = subjectSuggestionsFromCodes(subjectCodes)
    courseSuggestions = courseSuggestionsFromSubjectsAndTokens(subjectCodes, tokens)

    topSuggestions = (courseSuggestions + subjectSuggestions)[:SUGGESTION_COUNT]
    return json.dumps(topSuggestions)

QUESTIONS_PER_PAGE = 10
def questionsForCourse(subject, number, user_id, page=1):
    return json.dumps(discussion_utils.questions_and_answers_for_courses([{'subject': subject, 'number': number}], user_id,
        limit=QUESTIONS_PER_PAGE, offset=(page - 1) * QUESTIONS_PER_PAGE), cls=utils.SchemaEncoder)

def recentQuestionsForUser(user_id, sort='recent', page=1):
    """
    page start at 1
    """
    # Should this include tentative courses too?
    completed_courses = student_utils.completed_courses_and_urls(user_id, transfer_courses=False)

    questions = discussion_utils.questions_and_answers_for_courses(completed_courses, user_id,
        sort=sort, limit=QUESTIONS_PER_PAGE, offset=(page - 1) * QUESTIONS_PER_PAGE)
    unansweredQuestions = [question for question in questions if not question['userAnswered']]
    return json.dumps(unansweredQuestions, cls=utils.SchemaEncoder)