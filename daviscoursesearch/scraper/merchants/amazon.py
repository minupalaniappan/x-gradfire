import xml.etree.ElementTree as etree
import xmltodict
import hashlib, hmac, base64
import requests
import urllib.parse
from datetime import datetime
from ...common.config import aws_access_key, aws_secret_key, amzn_associate_tag

AMZN_API_ENDPOINT = "http://webservices.amazon.com/onca/xml"
SIGNATURE_HEADER = """GET
webservices.amazon.com
/onca/xml
"""
AMZN_XML_NAMESPACES = {
  # flag for xmltodict indicating to strip the namespace from tags
  "http://webservices.amazon.com/AWSECommerceService/2011-08-01": None
}

def generate_signature(params):
  sorted_param_list = list()
  for k, v in sorted(params.items(), key=lambda item: item[0]):
    sorted_param_list.append('{}={}'.format(k, urllib.parse.quote_plus(v)))

  encoded_param_list = SIGNATURE_HEADER + '&'.join(sorted_param_list)
  hmac_params = hmac.new(aws_secret_key.encode('utf-8'), encoded_param_list.encode('utf-8'), hashlib.sha256).digest()
  return str(base64.b64encode(hmac_params), 'utf-8')

def amazon_isbn_lookup(isbn, response_group):
  parameters = {
    'Service': 'AWSECommerceService',
    'Operation': 'ItemLookup',
    'ResponseGroup': response_group,
    'SearchIndex': 'All',
    'IdType': 'ISBN',
    'ItemId': isbn,
    'AWSAccessKeyId': aws_access_key,
    'AssociateTag': amzn_associate_tag,
    'Timestamp': datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
  }
  parameters['Signature'] = generate_signature(parameters)

  resp = requests.get(AMZN_API_ENDPOINT, params=parameters)
  parsed_resp = xmltodict.parse(resp.text, process_namespaces=True, namespaces=AMZN_XML_NAMESPACES)
  return parsed_resp

def offers_for_isbn(isbn):
  resp = amazon_isbn_lookup(isbn, 'OfferFull')
  # TODO parse out applicable fields and return organized dict ready to be stored in offer table
  offers_url = resp['ItemLookupResponse']['Items']['Item']['Offers']['MoreOffersUrl']
  offers_url = urllib.parse.unquote(offers_url)
  return offers_url

def item_attributes_for_isbn(isbn):
  resp = amazon_isbn_lookup(isbn, 'ItemAttributes')
  try:
    return resp['ItemLookupResponse']['Items']['Item']['ItemAttributes']
  except TypeError:
    return resp['ItemLookupResponse']['Items']['Item'][0]['ItemAttributes']

