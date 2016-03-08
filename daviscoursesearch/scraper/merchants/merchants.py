from ...flaskapp.utils.db_utils import conn as db_conn
from datetime import datetime
from decimal import Decimal
import json
import requests

class MerchantApi(object):
  def lookup_isbn(self, isbn):
    pass

  def lookup_isbns(self, isbns):
    pass

def store_offer(offer):
  cur = db_conn.cursor()
  offer['rental_id'] = None
  if offer.get('term_days'):
    cur.execute("""INSERT INTO textbooks_rentals (term_days) VALUES (%s)
      RETURNING id""", offer['rental_term_days'])

    offer['rental_id'] = cur.fetchone()[0]

  offer['updated'] = datetime.now()

  cur.execute("""INSERT INTO textbooks_offers
    (book_id, merchant, product_id, rental_id, list_price, price_with_shipping, updated)
    VALUES (%(book_id)s, %(merchant)s, %(product_id)s, %(rental_id)s, %(list_price)s,
      %(price_with_shipping)s, %(updated)s)""", offer)

def book_id_for_isbn(isbn):
  cur = db_conn.cursor()
  cur.execute("SELECT id FROM courses_textbooks WHERE isbn = %s", (isbn,))
  return cur.fetchone()[0]

def store_offers_for_isbn(isbn):
  book_id = book_id_for_isbn(isbn)
  chg = CheggRentalApi(chegg_credentials['api_key'], chegg_credentials['password'])
  offers = chg.lookup_isbn(isbn)
  for offer in offers:
    import ipdb; ipdb.set_trace()
    shipping_price = min(offer['ShippingPrices'], key=lambda price: float(price['cost_each']))['cost_each']
    price_with_shipping = str(Decimal(offer['BookInfo']['ListPrice']) + Decimal(shipping_price))
    offer_fields = {
      'book_id': book_id,
      'product_id': None,
      'price_with_shipping': price_with_shipping,
      'list_price': offer['BookInfo']['ListPrice'],
      'merchant': 'chegg'
    }

    if offer['Renting']:
      quarter_term = next(term for term in offer['Terms'] if term['term'] == 'QUARTER')
      offer_fields['term_days'] = quarter_term['term_days']
      offer_fields['list_price'] = quarter_term['price']
      offer_fields['price_with_shipping'] = str(Decimal(quarter_term['price']) + Decimal(shipping_price))
      store_offer(offer_fields)
