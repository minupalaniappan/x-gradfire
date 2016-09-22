from ..utils.db_utils import conn as db_conn
import json
import psycopg2.extras

def notifications_for_user(user_id):
    """
    Returns list of notifications. Dict with two keys, "type" and "data"

     [{"type": "answered", "data": {"name": "Sean Davis", "question_id": 1, "answer_id": 1}}]
    """
    cur = db_conn.cursor(cursor_factory=psycopg2.extras.DictCursor)
    cur.execute("SELECT id, type, read, data FROM notifications WHERE user_id = %s ORDER BY read DESC", (user_id,))
    notifications = cur.fetchall()
    return notifications
