-- on a fresh installation, run cat schema.sql | psql postgres

CREATE DATABASE davis_course_search;
\c davis_course_search

CREATE USER dcs WITH PASSWORD 'Y3NxsYo8JNjARJ';
grant all privileges on database davis_course_search to dcs;

CREATE TABLE ge_areas (id SERIAL, shorthand varchar(4), name text,
 PRIMARY KEY (id));

 CREATE TABLE instructors (id SERIAL, name text,
 PRIMARY KEY (id));

 CREATE TABLE courses (id SERIAL,
 term_year smallint,
 term_month smallint,
 crn smallint,
 units smallint,
 subject varchar(3),
 max_enrollment smallint,
 number smallint,
 title text,
 available_seats smallint,
 instructor_id int,
 description text,
 section text, 
 drop_time smallint,
 prerequesites text
 PRIMARY KEY (id),
 FOREIGN KEY (instructor_id) REFERENCES instructors(id)
);

CREATE TABLE meetings (id SERIAL,
	course_id int FOREIGN KEY REFERENCES courses(id),
	start_time time,
	end_time time,
	location text,
	monday boolean,
	tuesday boolean,
	wednesday boolean,
	thursday boolean,
	friday boolean,
	saturday boolean);

CREATE TABLE courses_ge_areas (course_id int,
 ge_area_id int,
 FOREIGN KEY (course_id) REFERENCES courses(id),
 FOREIGN KEY (ge_area_id) REFERENCES ge_areas(id));

CREATE TABLE courses_meetings (course_id int FOREIGN KEY REFERENCES courses(id),
meeting_id int FOREIGN KEY REFERENCES meetings