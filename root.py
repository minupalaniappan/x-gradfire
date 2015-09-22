from flask import Flask
from flask import render_template
app = Flask(__name__)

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