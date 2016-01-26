from itertools import chain
from collections import OrderedDict

def _schedule_str_from_minutes(minutes_since_midnight):
  hours = minutes_since_midnight // 60
  minutes = minutes_since_midnight % 60
  meridian = 'AM'

  if hours >= 12:
    meridian = 'PM'
    if hours > 12:
      hours = hours - 12
  hours = str(hours)
  minutes = str(minutes)

  return '{}:{} {}'.format(hours.zfill(2), minutes.zfill(2), meridian)

def time_range_for_sections(sections, period_minutes=30):
  """
  Assumes meetings iterable is sorted by start time ascending
  """
  meetings_agg = list(chain(*[section['meetings'] for section in sections]))
  if not meetings_agg:
    return []

  min_time = min([meeting['start_time_minutes'] for meeting in meetings_agg])
  max_time = max([meeting['end_time_minutes'] for meeting in meetings_agg])
  if min_time % period_minutes != 0:
    min_time = 30 * (min_time // 30) # nearest 30 min increment before min_time

  if max_time % period_minutes != 0:
    max_time = 30 * (max_time // 30) # nearest 30 min increment after max_time

  return [(minutes, _schedule_str_from_minutes(minutes)) for minutes in range(min_time, max_time, period_minutes)]

def sections_on_day_and_time(sections, day, time, z_index, period_minutes):
  for section in sections:
    for meeting in section['meetings']:
      if (day in meeting['days']
        and meeting['start_time_minutes'] >= time
        and meeting['start_time_minutes'] < time + period_minutes):
        z_index += 1
        meeting['offset'] = (meeting['start_time_minutes'] - time) / period_minutes
        yield (section, meeting, z_index)

def sections_by_time_and_day(sections, days, period_minutes):
  """
  time_range is from time_range_for_sections
  """
  sections_time_day = list()
  time_range = time_range_for_sections(sections, period_minutes=period_minutes)
  z_index = 0
  for minutes, time_str in time_range:
    local_sections = list()

    for day in days:
      sections_by_day = (day, list(sections_on_day_and_time(sections, day, minutes, z_index, period_minutes)))
      local_sections.append(sections_by_day)

      if sections_by_day[1]:
        # mark_hard_conflicts(sections_by_day[1])
        z_index = sections_by_day[1][-1][2]

    sections_by_time = (time_str, local_sections)
    sections_time_day.append(sections_by_time)

  return sections_time_day
