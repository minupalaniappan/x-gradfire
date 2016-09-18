from ..utils.discussion_utils import questions_and_answers_for_courses,answers_for_courses
from ..utils import student_utils
from ...common.constants import CURRENT_TERM
from itertools import chain

def recentQuestionsForUser(user_id):
    # Should this include tentative courses too?
    completed_courses = student_utils.completed_courses_and_urls(user_id, transfer_courses=False)

    questions = questions_and_answers_for_courses(completed_courses, user_id)
    return [question for question in questions if not question['userAnswered']]

def answersRelevantToUserSchedule(user_id, added_courses):
    # answers to questions user has scheduled
    tentative_courses = list(chain(*[courses for term, courses in added_courses.items() if term > CURRENT_TERM]))
    return answers_for_courses(tentative_courses, user_id)

def context(user_id, added_courses):
    return {'recentQuestions': recentQuestionsForUser(user_id),
            'answersRelevantToSchedule': answersRelevantToUserSchedule(user_id, added_courses['sections'])}
