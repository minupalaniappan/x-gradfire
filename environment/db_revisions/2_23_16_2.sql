ALTER TABLE textbooks_offers RENAME product_id TO offer_id;
ALTER TABLE textbooks_offers ADD merchant_metadata json;