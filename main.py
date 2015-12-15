import argparse
import os.path
from environment import config
config.secret_key = open(os.path.join(config.project_root, 'secret', 'secret_key'), 'rb').read()

parser = argparse.ArgumentParser()
parser.add_argument('--env')
args = parser.parse_args()
if args.env == 'dev':
  config.db_name = 'dcs_dev'

import daviscoursesearch.flaskapp.root as root
root.app.run()
