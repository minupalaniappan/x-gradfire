from ..utils.discussion_utils import questions_and_answers_for_courses,answers_for_courses
from ..utils import student_utils, utils
from ...common.constants import CURRENT_TERM
from itertools import chain
import json

QUESTIONS_PER_PAGE = 10
def recentQuestionsForUser(user_id, sort='recent', page=1):
    """
    page start at 1
    """
    # Should this include tentative courses too?
    completed_courses = student_utils.completed_courses_and_urls(user_id, transfer_courses=False)

    questions = questions_and_answers_for_courses(completed_courses, user_id, sort=sort, limit=QUESTIONS_PER_PAGE, offset=(page - 1) * QUESTIONS_PER_PAGE)
    unansweredQuestions = [question for question in questions if not question['userAnswered']]
    return json.dumps(unansweredQuestions, cls=utils.SchemaEncoder)

def answersRelevantToUserSchedule(user_id, added_courses):
    # answers to questions user has scheduled
    tentative_courses = list(chain(*[courses for term, courses in added_courses.items() if term > CURRENT_TERM]))
    return answers_for_courses(tentative_courses, user_id)

def context(user_id, added_courses):
    return {'recentQuestions': recentQuestionsForUser(user_id),
            'answersRelevantToSchedule': answersRelevantToUserSchedule(user_id, added_courses['sections'])}
