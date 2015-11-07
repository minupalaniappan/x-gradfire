import unittest
from daviscoursesearch.flaskapp.utils.student_utils import _ge_completion_initial_sum, _ge_completion_resolve_conflicts
from daviscoursesearch.common.constants import GE_AREAS, GE_AREAS_BY_CATEGORY

class TestGeCompletion(unittest.TestCase):
  def test_ge_initial_sum_no_conflicts(self):
    """
    Ensures the initial GE completion sum is accurate when conflicts are not present.
    Tests with mock courses, each of which is 4 units and satisfies one GE area. 
    """
    # Setup
    course_completion_records = list()
    for area in GE_AREAS:
      record = (None, None, None, 4, [area])
      course_completion_records.append(record)

    # Test
    area_totals, conflicting_records = _ge_completion_initial_sum(course_completion_records)
    self.assertTrue(len(conflicting_records) == 0)
    for area in GE_AREAS:
      try:
        self.assertTrue(area_totals[area] == 4)
      except AssertionError as e:
        print('Area {} failed assertion'.format(area))
        raise e

  def test_ge_initial_sum_with_conflicts(self):
    """
    Ensures the initial GE completion sum is accurate when conflicts are present.
    """
    # Setup
    course_completion_records = list()
    
    # For each GE category, add a course that satisfies two areas within the category.
    # Each record contains a conflict
    for category, areas in GE_AREAS_BY_CATEGORY.items():
      record = (None, None, None, 4, areas[:2])
      course_completion_records.append(record)

    # Test
    area_totals, conflicting_records = _ge_completion_initial_sum(course_completion_records)
    self.assertTrue(len(conflicting_records) == len(course_completion_records))
    self.assertFalse(any(total > 0 for total in area_totals.values()))