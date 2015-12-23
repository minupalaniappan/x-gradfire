# coding: utf-8
import inflect
import re
from collections import namedtuple
import daviscoursesearch.common.constants as common_constants
from constants import SUBJECT_WORD_SYNONYMS
from itertools import combinations, chain
from pprint import PrettyPrinter

DELIMETERS = ['-', '&', '/']
infl = inflect.engine()

def split_word(word):
	for delimeter in DELIMETERS:
		split = word.split(delimeter)
		if len(split) > 1:
			return split

	return [word]

def add_synonyms(word):
	synonyms = SUBJECT_WORD_SYNONYMS.get(word, None)
	if synonyms:
		if isinstance(synonyms, str):
			return [word, synonyms]
		elif isinstance(synonyms, set):
			return [word] + list(synonyms)
	else:
		return [word]

def flatten_keywords(subjects):
	return map(
		lambda subject: subject._replace(keywords=chain(*subject.keywords)), subjects
	)

SubjectKeywords = namedtuple('SubjectKeywords', ['keywords', 'code'])
subject_keywords = map(
	lambda subject: SubjectKeywords(keywords=subject[0].split(' '), code=subject[1]),
		common_constants.SUBJECT_CODES_BY_NAME.items()
)

# Remove unecessary special characters
subject_keywords = map(
	lambda subject: subject._replace(keywords=(map(lambda word: re.sub(r'^[^A-Za-z]|[^A-Za-z]$', '', word), subject.keywords))),
	subject_keywords)

# Filter out empty keywords
subject_keywords = map(lambda subject: subject._replace(keywords=filter(lambda word: word, subject.keywords)), subject_keywords)


# lower case
subject_keywords = map(
	lambda subject: subject._replace(keywords=map(lambda word: word.lower(), subject.keywords)), subject_keywords
	)

# Filter out conjunctions
subject_keywords = map(lambda subject: subject._replace(keywords=filter(lambda word: word not in common_constants.CONJUNCTIONS, subject.keywords)), subject_keywords)

# split by DELIMETERS constant
subject_keywords = map(
	lambda subject: subject._replace(keywords=map(split_word, subject.keywords)), subject_keywords
)
subject_keywords = flatten_keywords(subject_keywords)

# include synonyms
subject_keywords = map(
	lambda subject: subject._replace(keywords=map(add_synonyms, subject.keywords)), subject_keywords
)
subject_keywords = flatten_keywords(subject_keywords)

# include plural/non-plural form
subject_keywords = map(
	lambda subject: subject._replace(keywords=map(lambda word: (word, infl.plural(word)), subject.keywords)), subject_keywords
	)
subject_keywords = flatten_keywords(subject_keywords)

# TODO dedupe subject codes

# Print dictionary of subjects by keyword
subjects_by_keyword = dict()
for subject in subject_keywords:
	for word in subject.keywords:
		try:
			subjects_by_keyword[word] += (subject.code,)
		except KeyError:
			subjects_by_keyword[word] = (subject.code,)

PrettyPrinter(indent=4).pprint(subjects_by_keyword)