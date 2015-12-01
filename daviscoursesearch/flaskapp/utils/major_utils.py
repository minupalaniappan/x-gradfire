import json
from .db_utils import conn as db_conn
from .course_utils import course_numbers_for_subject
from ...common.tokenizer import match_course_number
def majors_by_id():
  """
  Returns list of tuple (id, major_name)
  """
  cur = db_conn.cursor()
  cur.execute("SELECT id, name FROM majors ORDER BY name asc")
  return cur.fetchall()

def get_major_reqs(major_id):
  cur = db_conn.cursor()
  cur.execute("SELECT requirements_json FROM majors WHERE id=%s", (major_id,))
  return cur.fetchone()[0]

def normalize_major_reqs(major_req_json):
  req_tree = json.loads(major_req_json)
  def normalize_node(node, parent):
    try:
      for child in node['children']:
        normalize_node(child, node)
      if node['min_units'] and not node['max_units']:
        node['max_units'] = node['min_units']
    except KeyError:
      try:
        nrml_components = [match_course_number(number).normalized_value
          for number in node['number'].split('-') if number]
        if len(nrml_components) == 2:
          node['number'] = '-'.join(nrml_components)
        else:
          node['number'] = ''.join(nrml_components)
      except AttributeError:
        pass
      except KeyError as e:
        print(node)
        raise e
  normalize_node(req_tree, None)
  return json.dumps(req_tree)

def store_major_reqs(major_id, req_json):
  cur = db_conn.cursor()
  req_json_nrml = normalize_major_reqs(req_json)
  cur.execute("UPDATE majors SET requirements_json=%s WHERE id=%s", (req_json_nrml, major_id))