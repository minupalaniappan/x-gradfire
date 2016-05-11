alter table courses_prerequisites rename subject to req_subject;
alter table courses_prerequisites rename number to req_number;
alter table courses_prerequisites add subject text;;
alter table courses_prerequisites add number text;
alter table courses_prerequisites add term_year int;
alter table courses_prerequisites add term_month int;
update courses_prerequisites set subject = (SELECT subject FROM courses WHERE id = course_id),
    number = (SELECT number FROM courses WHERE id = course_id),
    term_year = (SELECT term_year FROM courses WHERE id = course_id),
    term_month = (SELECT term_month FROM courses WHERE id = course_id);
alter table courses_prerequisites drop course_id;

CREATE INDEX courses_prerequisites_subj_num ON courses_prerequisites (subject, number);

