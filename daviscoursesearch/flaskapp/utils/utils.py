from itertools import islice
from ...common import constants as const
import re
import time

def timeit(method):

    def timed(*args, **kw):
        ts = time.time()
        result = method(*args, **kw)
        te = time.time()

        print('%r (%r, %r) %2.2f sec' % \
              (method.__name__, args, kw, te-ts))
        return result

    return timed

def uniq_by_key(list_dicts, dict_key):
    """
    http://stackoverflow.com/questions/4370660/unique-list-of-dicts-based-on-keys
    """
    seen = set()

    return [seen.add(obj[dict_key]) or obj for obj in list_dicts if obj[dict_key] not in seen]

def split_and_strip_nonalpha(text):
    """
    'HELLO$ my name IS #andy' -> ['hello', 'my', 'name',  'is',  'andy']
    """
    text_stripped = [re.sub(r'[^A-Za-z0-9]', '', kw.lower()) for kw in text.split()]
    return [kw for kw in text_stripped if kw]

def window(seq, n=2):
    "Returns a sliding window (of width n) over data from the iterable"
    "   s -> (s0,s1,...s[n-1]), (s1,s2,...,sn), ...                   "
    "https://docs.python.org/release/2.3.5/lib/itertools-example.html"
    it = iter(seq)
    result = tuple(islice(it, n))
    if len(result) == n:
        yield result
    for elem in it:
        result = result[1:] + (elem,)
        yield result

def unique_everseen(iterable, key=None):
    "List unique elements, preserving order. Remember all elements ever seen."
    # unique_everseen('AAAABBBCCDAABBB') --> A B C D
    # unique_everseen('ABBCcAD', str.lower) --> A B C D
    seen = set()
    seen_add = seen.add
    if key is None:
        for element in filterfalse(seen.__contains__, iterable):
            seen_add(element)
            yield element
    else:
        for element in iterable:
            k = key(element)
            if k not in seen:
                seen_add(k)
                yield element

def next_term(term_year, term_month):
    try:
        next_month = next(key for key in const.VALID_SESSIONS.keys() if key > term_month)
        return (term_year, next_month)
    except StopIteration:
        return (term_year + 1, min(const.VALID_SESSIONS.keys()))

def previous_term(term_year, term_month):
    try:
        months_desc = list(const.VALID_SESSIONS.keys())
        months_desc.reverse()
        prev_month = next(key for key in months_desc if key < term_month)
        return (term_year, prev_month)
    except StopIteration:
        return (term_year - 1, max(const.VALID_SESSIONS.keys()))

def term_range(start_term, end_term):
    term = start_term
    while term < end_term:
        term = next_term(*term)
        yield term

def format_units(units_low, units_hi):
    if not units_low and not units_hi:
        return

    if units_low and isinstance(units_low, float) and units_low.is_integer():
        units_low = int(units_low)
    if units_hi and isinstance(units_hi, float) and units_hi.is_integer():
        units_hi = int(units_hi)

    if units_low == units_hi:
        return str(units_low)
    else:
        return '{}-{}'.format(units_low, units_hi)
