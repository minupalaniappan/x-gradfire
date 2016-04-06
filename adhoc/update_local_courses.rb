#!/usr/bin/env ruby

require 'tempfile'
file = Tempfile.new('discourse')

system("aws s3 cp s3://ucdiscourse/db/latest.dump #{file.path}")
system("pg_restore -Fc -d davis_course_search #{file.path}")