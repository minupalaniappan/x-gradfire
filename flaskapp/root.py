#imports
import time
from sqlite3 import dbapi2 as sqlite3
from hashlib import md5
from datetime import datetime
from flask import Flask, request, session, url_for, redirect, \
     render_template, abort, g, flash, _app_ctx_stack
from werkzeug import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)

# configuration
#DATABASE = '/tmp/flaskr.db'
#DEBUG = True
#SECRET_KEY = 'development key'
#USERNAME = 'admin'
#PASSWORD = 'default'

@app.route("/")
def hello():
    return render_template('index.html')

@app.route('/course/<int:id>')
def show_course_profile(id=None):
    return render_template('profile.html', id=id)


@app.route("/me")
def you():
    return "Welcome to your profile page!"

if __name__ == "__main__":
    app.run()