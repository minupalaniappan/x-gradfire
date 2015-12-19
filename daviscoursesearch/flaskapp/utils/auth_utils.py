import os
from passlib.hash import pbkdf2_sha512
from passlib.utils import ab64_decode
from ...common.config import remember_me_expiration

def salt_and_checksum_text(text, salt_text=None):
  salt = None
  if salt_text:
    salt = ab64_decode(salt_text.encode('utf-8'))

  hash_ = pbkdf2_sha512.encrypt(text, salt=salt)
  digest, rounds, salt, checksum = hash_[1:].split('$')
  return (salt, checksum)