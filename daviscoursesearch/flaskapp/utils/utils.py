from itertools import islice
from ...common import constants as const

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
    while term <= end_term:
        term = next_term(*term)
        yield term