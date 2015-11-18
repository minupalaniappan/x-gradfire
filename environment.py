import daviscoursesearch.common.config as config
import os.path
abs_root_path = os.path.abspath(__file__)
config.project_root = os.path.dirname(abs_root_path)
config.logging_dir = os.path.join(config.project_root, 'logs')