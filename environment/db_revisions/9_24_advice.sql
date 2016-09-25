CREATE TABLE course_advice (
    id SERIAL PRIMARY KEY,
    user_id int REFERENCES students,
    subject text,
    number text,
    term_year int,
    term_month int,
    advice text
);