import os
import re
from daviscoursesearch.common.constants  import SUBJECT_CODES_BY_NAME, SUBJECTS_BY_KEYWORD
from daviscoursesearch.common.tokenizer import match_course_number
from nltk.parse import stanford
from nltk.tree import Tree, ParentedTree

STANFORD_JARS = '/Users/andyh2/Documents/projects/daviscoursesearch/prerequisites/stanford-jars/'
MODEL_PATH = "/Users/andyh2/Documents/projects/daviscoursesearch/prerequisites/englishPCFG.ser.gz"
os.environ['STANFORD_PARSER'] = STANFORD_JARS
os.environ['STANFORD_MODELS'] = STANFORD_JARS

parser = stanford.StanfordParser(model_path=MODEL_PATH)

def find_nearest_parent(np_pos, requirement_node):
  nearest_parent = requirement_node

  def traverse(node):
    nonlocal np_pos, nearest_parent
    node_len = len(node['np_pos'])    
    if node_len > len(nearest_parent['np_pos']) and np_pos[:node_len] == node['np_pos']:
      nearest_parent = node

    for child in node['children']:
      if isinstance(child, dict):
        traverse(child)
  
  traverse(requirement_node)
  
  if len(np_pos) == len(nearest_parent['np_pos']): 
    # Parent cannot be same height
    nearest_parent = None

  return nearest_parent

def insert_relationship(relationship, np_pos, requirements):
  if not requirements['np_pos']:
    requirements['relationship'] = relationship
    requirements['np_pos'] = np_pos
    return

  parent = find_nearest_parent(np_pos, requirements)
  if not parent: 
    # No suitable parent; set incoming relationship to the root
    child = requirements.copy()
    requirements['np_pos'] = np_pos
    requirements['relationship'] = relationship
    requirements['children'] = [child]
    return
  elif parent['np_pos'] == np_pos:
    # Relationship already exists
    return
  elif parent['relationship'] == relationship:
    # Redundant relationship; ignore
    return

  # Parent is good; insert in appropriate spot
  new_node = {'children': [],
              'relationship': relationship,
              'np_pos': np_pos}
  parent['children'].append(new_node)


def insert_requirement(requirement, np_pos, requirements):
  parent = find_parent(np_pos, requirements)
  parent['children'].append(requirement)

PHRASE_LABELS = ['NP', 'ADJP', 'QP', 'NUMP', 'UCP']
CONJUNCTION_LABELS = ['CC']
CONJUNCTIONS = ['and', 'or']
HARD_REQ_INVALIDATORS = ['recommended', 'concurrent', 'concurrently', 'equivalent']

def remove_np_pos(requirements):
  requirements.pop('np_pos', None)
  for child in requirements['children']:
    if isinstance(child, dict):
      remove_np_pos(child)

def flatten_relationships(requirements, parent=None):
  children = requirements['children']
  if len(children) == 1:
    if parent:
      parent['children'].append(children[0])
      parent['children'].remove(requirements)
      requirements = children[0]
      flatten_relationships(parent)
      if isinstance(requirements, tuple):
        return
    else:
      if isinstance(children[0], dict):
        requirements['children'] = children[0]['children']
        requirements['relationship'] = children[0]['relationship']

  # Flatten immediate children -- can this be refactored so we don't process children twice?

  for child in requirements['children']:
    if isinstance(child, dict):
      if child['relationship'] == requirements['relationship']:
        requirements['children'].remove(child)
        requirements['children'] += child['children']
  # Then recurse
  for child in requirements['children']:
    if isinstance(child, dict):
      flatten_relationships(child, requirements)

  if not requirements['children']:
    requirements = None
  return requirements

def dedupe(requirements):
  deduped_children = list()
  for child in requirements['children']:
    if isinstance(child, dict):
      deduped_children.append(dedupe(child))
    else:
      if child not in deduped_children:
        deduped_children.append(child)

  requirements['children'] = deduped_children
  return requirements

def parse_requirements(tree, initial_subject=None):
  invalidated_nodes = []

  for idx, leaf in enumerate(tree.leaves()):
    if leaf in HARD_REQ_INVALIDATORS:
      tree_pos = tree.leaf_treeposition(idx)

      # tree[tree_pos[:-2]] always represents leaf's containing phrase. parent() call is necessary
      # for the next level above, because can't assume that trimming off the tuple 
      # will always yield the correct parent

      parent = tree[tree_pos[:-2]].parent()
      closest_np_or_root = tree[0]
      while parent and closest_np_or_root == tree[0]:
        if parent.label() in PHRASE_LABELS:
          closest_np_or_root = parent
        parent = parent.parent()
      invalidated_nodes.append(closest_np_or_root)

  requirements = {'children': [], 'relationship': 'and', 'np_pos': None}
  subject = initial_subject
  subject_candidate = ([], set()) # (['kw1', 'kw2', ...], set('SUBJ1', 'SUBJ2', ...))
  idx = 0
  treepositions = tree.treepositions()

  def populate_requirements(node):
    nonlocal idx, subject_candidate, subject, requirements
    pos = treepositions[idx]
    idx = idx + 1

    if isinstance(node, Tree):
      label = node.label()
      if label in PHRASE_LABELS:
        for child in node:
          if child.label() in CONJUNCTION_LABELS:
            relationship = child.leaves()[0]
            insert_relationship(relationship, pos, requirements)
      for child in node:
        if child not in invalidated_nodes:
          populate_requirements(child)
        else:
          idx = idx + 1
    else:
      course_number_match = match_course_number(node)
      if course_number_match: 
        # Assumption: course numbers immediately follow subject names
        # e.g. Computer Science 60
        candidate_words, subjects = subject_candidate
        subject_phrase = ' '.join([word.title() for word in candidate_words])

        if candidate_words and candidate_words[0].startswith('course'):
          subject = 'course'
        elif subject_phrase in SUBJECT_CODES_BY_NAME.keys():
          subject = SUBJECT_CODES_BY_NAME.get(subject_phrase)
        elif len(subjects) == 1:
          subject = next(iter(subjects))
        
        if subject: 
          # Reset subject candidate once a subject is identified
          subject_candidate = ([], set())
      else:
        # Process keyword
        if re.match(r'[a-z]+', node) and node not in CONJUNCTIONS:
          node_subjects =  set(SUBJECTS_BY_KEYWORD.get(node, []))
          if subject_candidate[1]:
            # Continue narrowing down existing subject candidate
            common_subjects = node_subjects & subject_candidate[1]
            subject_candidate = (subject_candidate[0] + [node], common_subjects)
          else:
            # node is beginning of new subject_candidate
            subject_candidate = ([node], node_subjects)

      if subject and course_number_match: 
        requirement = (subject, course_number_match.normalized_value)
        try:
          parent = find_nearest_parent(pos, requirements)
          parent['children'].append(requirement)
        except TypeError:
          # This occurs when no conjunctions are used in the prerequisite string. 
          # Default to AND
          requirements['children'].append(requirement)          

  populate_requirements(tree)
  remove_np_pos(requirements) # remove np_pos b/c it is irrelevant outside this funciton
  dedupe(requirements)

  if not requirements['children']:
    requirements = None

  return requirements, subject

def parse_prereq_text(text):
  normalized_text = ' '.join([word.strip().lower() for word in text.split()])
  sentence_split = [sentence.strip() for sentence in re.split('\.|;', normalized_text) if sentence.strip()]
  requirements = {
    'relationship': 'and',
    'children': []
  }
  starting_subject = None
  for sentence in sentence_split:
    sentence_trees = parser.raw_parse(sentence)
    tree = ParentedTree.convert(next(sentence_trees))
    tree.pretty_print()
    sentence_requirements, starting_subject = parse_requirements(tree, starting_subject)
    if sentence_requirements:
      requirements['children'].append(sentence_requirements)

  requirements = flatten_relationships(requirements)

  return requirements