ALTER TABLE students_ge_courses ADD is_category_conflict boolean;
ALTER TABLE students_ge_progress DROP units;
ALTER TABLE students_ge_progress ADD units_no_conflicts int;
ALTER TABLE students_ge_progress ADD units_all_conflicts int;
ALTER TABLE students_completed_courses ADD chosen_area text;
ALTER TABLE students_course_equivalences ADD chosen_area text;