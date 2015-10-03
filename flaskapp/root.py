from flask import Flask, render_template
from models import DbInterface

app = Flask(__name__)
app.debug = True
app.config.from_object(__name__)
app.config.from_envvar('DAVISCOURSESEARCH_SETTINGS', silent=True)
dbi = DbInterface()

TERM_MONTH_BY_SESSION = {
    'fall': 10,
    'fall_semester': 9,
    'summer_session_2': 7, 
    'summer_special': 6,
    'summer_session_1': 5,
    'spring': 3,
    'spring_semester': 2,
    'winter': 1
}

@app.route("/")
def hello():
    return render_template('index.html')

@app.route('/search/<query>/')
def result(query=None):
    return render_template('results.html', query=query)


@app.route('/course/<int:term_year>/<session>/<int:crn>')
def show_course_profile(term_year=None, session=None, crn=None):
    term_month=None
    try:
        term_month = TERM_MONTH_BY_SESSION[session]
    except IndexError:
        # TODO return 400 bad req
        pass

    courses = dbi.get_courses(term_year=term_year, term_month=term_month, crn=crn)
    try:
        return render_template('profile.html', course=next(courses))
    except StopIteration:
        # TODO return 404
        pass

@app.route("/me")
def you():
    return "Welcome to your profile page!"

if __name__ == "__main__":
    app.run()