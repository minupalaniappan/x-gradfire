from itertools import chain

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