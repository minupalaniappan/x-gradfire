from daviscoursesearch.flaskapp.models.models import FilterConditions
import unittest

class TestFilterConditions(unittest.TestCase):
  def test_ge_area_condition(self):
    areas = ['American Culture, Government, and History', 'Scientific Literacy']
    sql, values = FilterConditions.ge_areas(',,'.join(areas))
    self.assertEqual(values, areas)