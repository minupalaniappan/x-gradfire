import daviscoursesearch.common.config as config
import os.path
abs_root_path = os.path.abspath(__file__)
config.logging_dir = os.path.join(os.path.dirname(abs_root_path), 'logs')
config.secret_key = open(os.path.join(os.path.dirname(abs_root_path), 'secret', 'secret_key'), 'rb').read()

import daviscoursesearch.flaskapp.root as root
root.app.run(port=80, host='0.0.0.0')
