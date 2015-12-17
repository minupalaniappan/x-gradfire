import argparse
import daviscoursesearch.common.config as config
import os.path
abs_root_path = os.path.abspath(__file__)
config.project_root = os.path.dirname(abs_root_path)
config.logging_dir = os.path.join(config.project_root, 'logs')
config.secret_key = open(os.path.join(config.project_root, 'secret', 'secret_key'), 'rb').read()

parser = argparse.ArgumentParser()
parser.add_argument('--env')
args, _ = parser.parse_known_args()

if args.env == 'dev':
  config.db_name = 'dcs_dev'