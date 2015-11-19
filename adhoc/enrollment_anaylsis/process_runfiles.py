from enrollment_utils import course_enrollments_per_run
import sys
import json

if __name__ == '__main__':
  with open(sys.argv[2], 'w') as f:
    enrollments_per_run = course_enrollments_per_run(sys.argv[1])
    for run in enrollments_per_run:
      f.write(json.dumps(run))
