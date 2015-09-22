from flask import Flask
app = Flask(__name__)

@app.route("/")
def hello():
    return "Search for classes that you want"

@app.route('/course/<int:id>')
def show_course_profile(id):
    return 'Course %d' % id

@app.route("/me")
def you():
    return "Welcome to your profile page!"

if __name__ == "__main__":
    app.run()