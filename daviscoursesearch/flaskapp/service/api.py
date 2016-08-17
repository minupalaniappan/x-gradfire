from  ..utils import discussion_utils
import json

SUCCESS = json.dumps({"success": 1})
def saveQuestion(user_id, question_id):
  discussion_utils.saveQuestion(user_id, question_id)
  return SUCCESS
