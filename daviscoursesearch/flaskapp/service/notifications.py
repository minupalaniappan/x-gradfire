from ..utils.db_utils import conn as db_conn
import json
import psycopg2.extras

NOTIFICATION_TYPES = {
    "question_endorsed": "endorsed your question",
    "answer_endorsed": "endorsed your answer",
    "answered": "answered your question"
}
def notifications_for_user(user_id):
    """
    Returns list of notifications. Dict with two keys, "type" and "data"

     [{"type": "answered", "data": {"name": "Sean Davis", "question_id": 1, "answer_id": 1}}]
    """
    cur = db_conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cur.execute("SELECT id, type, read, data FROM notifications WHERE user_id = %s ORDER BY read DESC", (user_id,))
    notifications = cur.fetchall()
    return notifications

DATA_FIELDS_BY_TYPE = {
    "question_endorsed": set(['name', 'question_id']),
    "answer_endorsed": set(['name', 'question_id', 'answer_id']),
    "answered": set(['name', 'question_id', 'answer_id'])
}

def push_notification(user_id, notif_type, data):
    cur = db_conn.cursor()
    if set(data.keys()) != DATA_FIELDS_BY_TYPE[notif_type]:
        raise ArgumentError("Invalid data fields for notification type {}; expected {}".format(data.keys(), DATA_FIELDS_BY_TYPE[notif_type]))
    cur.execute("INSERT INTO notifications (user_id, type, data) VALUES (%s, %s, %s)", (user_id, notif_type, json.dumps(data)))
