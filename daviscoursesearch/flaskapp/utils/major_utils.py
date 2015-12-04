import json
from .db_utils import conn as db_conn
from .course_utils import course_numbers_for_subject, units_for_course, units_for_course_range
from ...common.tokenizer import match_course_number
from operator import add

def majors_by_id():
  """
  Returns list of tuple for each major (id, name, variant)
  """
  cur = db_conn.cursor()
  cur.execute("SELECT id, name, variant FROM majors ORDER BY name ASC")
  return cur.fetchall()

def compute_major_progress(major_id, completed_courses):
  completed_units = 0
  total_major_units = 0
  major_reqs = json.loads(get_major_req_json(major_id))
  # TODO optimize by ensuring major_reqs is sorted with AND on left and OR on rigt
  # this will allow us to remove the first traversal because all hard reqs will be processed
  # before soft reqs
  hard_req_courses = list()
  def calc_hard_reqs(req_node):
    nonlocal hard_req_courses
    try:
      if reqs['rel'] == 'AND':
        for child in reqs['children']:
          calc_hard_reqs(child)
    except KeyError:
      course = (req_node['subject'], req_node['number'])
      if course in completed_courses:
        hard_req_courses.append(course)

  total_major_units = major_reqs['min_units']

  def sum_completed_courses(req_node, hard_req=True):
    nonlocal completed_units
    try:
      for child in req_node['children']:
        if hard_req and req_node['rel'] == 'AND':
          course = sum_completed_courses(child, hard_req=True)
        else:
          course = sum_completed_courses(child, hard_req=False)

        if course and (hard_req or (not hard_req and course[:2] not in hard_req_courses)):
          completed_units += course[2]

    except KeyError:
      course = (req_node['subject'], req_node['number'])
      if course in completed_courses:
        course_credit = units_for_course(course[0], course[1])[0] # min default; TODO store student unit completion for accurate credit
        return course + (course_credit,)
  sum_completed_courses(major_reqs)
  print(completed_units)
  print(total_major_units)
def add_major(name, variant):
  cur = db_conn.cursor()
  cur.execute("INSERT INTO majors (name, variant) VALUES (%s, %s)", (name, variant))

def update_major(major_id, name, variant):
  cur = db_conn.cursor()
  cur.execute("UPDATE majors SET name = %s, variant = %s WHERE id = %s", (name, variant, major_id))

def remove_major(major_id):
  cur = db_conn.cursor()
  cur.execute("DELETE FROM majors WHERE id = %s", (major_id,))

def get_major_req_json(major_id):
  cur = db_conn.cursor()
  cur.execute("SELECT requirements_json FROM majors WHERE id=%s", (major_id,))
  result = cur.fetchone()[0]
  if not result:
    result = ''
  return result

def floatOrZero(s):
  try:
    return float(s)
  except ValueError:
    return 0.0

def normalize_major_reqs(major_req_json):
  req_tree = json.loads(major_req_json)
  def normalize_node(node, parent):
    try:
      # Group node
      unit_total = (0,0)
      children_unit_range = None
      for child in node['children']:
        child_unit_total = normalize_node(child, node)
        if not child_unit_total:
          continue

        if not children_unit_range:
          children_unit_range = child_unit_total
        else:
          if child_unit_total[0] < children_unit_range[0]:
            children_unit_range = (child_unit_total[0], children_unit_range[1])
          if child_unit_total[1] > children_unit_range[1]:
            children_unit_range = (children_unit_range[0], child_unit_total[1])

        if node['rel'] == 'AND':
          unit_total = tuple(map(add, unit_total, child_unit_total))
      if children_unit_range and unit_total == (0, 0):
        unit_total = children_unit_range

      # If not provided, compute node units
      node['min_units'] = floatOrZero(node['min_units'])
      node['max_units'] = floatOrZero(node['max_units'])
      stored_range = (node['min_units'], node['max_units'])
      if not node['override_units']:
        node['min_units'], node['max_units'] = unit_total
      else:
        unit_total = (node['min_units'], node['max_units'])

      return unit_total
    except KeyError:
      # Course node
      try:
        nrml_components = [match_course_number(number).normalized_value
          for number in node['number'].split('-') if number]
      except AttributeError:
        return None
      if len(nrml_components) == 2:
        # Select minimum units from valid courses
        node['number'] = '-'.join(nrml_components)
        return units_for_course_range(node['subject'], nrml_components)
      else:
        node['number'] = ''.join(nrml_components)
        return units_for_course(node['subject'], node['number'])

  normalize_node(req_tree, None)

  return json.dumps(req_tree)

def store_major_reqs(major_id, req_json):
  cur = db_conn.cursor()
  req_json_nrml = normalize_major_reqs(req_json)
  cur.execute("UPDATE majors SET requirements_json=%s WHERE id=%s", (req_json_nrml, major_id))