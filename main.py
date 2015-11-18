from environment import config
import os.path
config.secret_key = open(os.path.join(config.project_root, 'secret', 'secret_key'), 'rb').read()

import daviscoursesearch.flaskapp.root as root
root.app.run()
