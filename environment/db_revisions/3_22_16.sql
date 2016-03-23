ALTER TABLE textbooks_offers ADD isbn text;
UPDATE textbooks_offers SET isbn = (SELECT isbn FROM courses_textbooks WHERE id = book_id);