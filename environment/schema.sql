-- on a fresh installation, run cat schema.sql | psql postgres

CREATE DATABASE davis_course_search;
\c davis_course_search

CREATE TABLE ge_areas (id SERIAL PRIMARY KEY, shorthand varchar(4), name text);
CREATE TABLE instructors (id SERIAL PRIMARY KEY, name text);

CREATE TABLE courses (id SERIAL PRIMARY KEY,
 term_year smallint,
 term_month smallint,
 crn varchar(10),
 units_low smallint,
 units_hi smallint,
 subject varchar(3),
 max_enrollment smallint,
 number varchar(4),
 title text,
 available_seats smallint,
 instructor_id int REFERENCES instructors(id),
 description text,
 section text, 
 drop_time smallint,
 prerequesites text
);

CREATE TABLE meetings (id SERIAL PRIMARY KEY,
	course_id int REFERENCES courses(id),
	start_time time,
	end_time time,
	location text,
	monday boolean,
	tuesday boolean,
	wednesday boolean,
	thursday boolean,
	friday boolean,
	saturday boolean);

CREATE TABLE courses_ge_areas (course_id int REFERENCES courses(id),
 ge_area_id int REFERENCES ge_areas(id));

CREATE TABLE courses_meetings (course_id int REFERENCES courses(id),
meeting_id int REFERENCES meetings);

CREATE USER dcs WITH PASSWORD 'Y3NxsYo8JNjARJ';
GRANT ALL PRIVILEGES on database davis_course_search to dcs;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dcs; 
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dcs; 