from ...common import constants as const
from ..utils import utils
from ..utils.course_utils import alternative_sections_for_course
from itertools import chain
import json

def add_prev_term_to_context(context, term_year, term_month):
    prev_term_year, prev_term_month = utils.previous_term(term_year, term_month)
    context['prev_session'] = const.PRETTY_SESSION_BY_MONTH[prev_term_month]
    context['prev_session_short'] = const.TERM_SESSION_BY_MONTH[prev_term_month]

def add_next_term_to_context(context, term_year, term_month):
    next_term_year, next_term_month = utils.next_term(term_year, term_month)
    context['next_session'] = const.PRETTY_SESSION_BY_MONTH[next_term_month]
    context['next_session_short'] = const.TERM_SESSION_BY_MONTH[next_term_month]

def getSchedule(context, term_year, term_session):
    term_month = const.TERM_MONTH_BY_SESSION[term_session]
    context['term_session'] = const.PRETTY_SESSION_BY_MONTH[term_month]
    if (term_year, term_month) < const.MAX_TERM:
        add_next_term_to_context(context, term_year, term_month)
    if (term_year, term_month) > const.CURRENT_TERM:
        add_prev_term_to_context(context, term_year, term_month)
    for section in chain(*[sections for term, sections in context['added_courses']['sections'].items()]):
        alt_sections = alternative_sections_for_course(section)

        section['alt_sections'] = [utils.stringify_obj_for_json(alt_section)
            for alt_section in alt_sections]
        for meeting in section['meetings']:
            meeting['conflicts_by_day'] = {day: list() for day in const.SCHEDULE_DAYS} # for JS

    # can't json encode tuple term key; use term code
    sections_without_tuple_key = [('{}{}'.format(*term), sections) for term, sections in context['added_courses']['sections'].items()]
    sections_without_tuple_key = [(term, [(utils.stringify_obj_for_json(section)) for section in sections])
            for term, sections in sections_without_tuple_key]

    context['schedule_added_courses_json'] = json.dumps(sections_without_tuple_key).replace("'", "\\'")
    context['period_minutes'] = 30
    context['schedule_days'] = const.SCHEDULE_DAYS
    return (term_year, term_month)
