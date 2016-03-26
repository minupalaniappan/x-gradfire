update textbooks_offers set price_with_shipping = (price_with_shipping::integer + 399)::text;
alter table textbooks_offers drop book_id;