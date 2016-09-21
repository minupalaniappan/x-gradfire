from ..utils import discussion_utils as discussion

def question_thread_for_question(subject, number, question_id, user_id=None):
    questions = discussion.questions_and_answers_for_course(subject, number, user_id)
    print(questions)
    return next(question for question in questions if question['id'] == question_id)

def related_questions(subject, number, user_id=None):
    pass