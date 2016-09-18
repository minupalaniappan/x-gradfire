ALTER TABLE students_added_courses ADD subject, number, term_year, term_month;
UPDATE students_added_courses SET
    subject = (SELECT courses.subject FROM courses WHERE courses.id = students_added_courses.course_id),
    number = (SELECT courses.number FROM courses WHERE courses.id = students_added_courses.course_id),
    term_year = (SELECT courses.term_year FROM courses WHERE courses.id = students_added_courses.course_id),
    term_month = (SELECT courses.term_month FROM courses WHERE courses.id = students_added_courses.course_id),