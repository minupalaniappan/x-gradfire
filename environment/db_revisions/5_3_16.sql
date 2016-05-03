CREATE TABLE course_questions
    (id SERIAL PRIMARY KEY,
     user_id int REFERENCES students(id),
     question text,
     timestamp timestamp);

CREATE TABLE course_answers
    (id SERIAL PRIMARY KEY,
     question_id int REFERENCES course_questions(id),
     user_id int REFERENCES students(id),
     answer text,
     timestamp timestamp
     );

CREATE TABLE course_upvotes
    (user_id int REFERENCES students(id),
     question_id int REFERENCES course_questions(id),
     answer_id int REFERENCES course_answers(id));