export var schedule = {
    setupScheduleForTerm: function(term) {
      var term_code = DCS.common.termCodeFromArr(term);

      var sections = _.find(window.ADDED_COURSES_BY_TERM, function(courses_by_term) {
        return courses_by_term[0] == term_code;
      });
      if(!sections) {
        return;
      }
      sections = sections[1];
      var courseList = document.getElementById('courseList');
      var meetingsList = [];
      DCS.schedule.added_sections = sections;
      for (var i = 0; i < DCS.schedule.added_sections.length; i++) {
        var course = DCS.schedule.added_sections[i];
        course['meetings'].forEach(fetchContent);
        function fetchContent(item) {
          meetingsList.push(item);
        }
      }
      var newMeetingsList = _.indexBy(meetingsList, 'days');
      for (var dayGroup in newMeetingsList) {
        var tempObj = newMeetingsList[dayGroup];
        newMeetingsList[dayGroup] = [];
        newMeetingsList[dayGroup].push(tempObj);
      }
      for (var dayGroup in newMeetingsList) {
        if(dayGroup.length > 1) {
          for (var p = 0; p < newMeetingsList[dayGroup].length; p++) {
            for (var z = 0; z < newMeetingsList[dayGroup][p]['days'].length; z++) {
              if(!newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]]) {
                newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]] = [];
              }
              newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]].push(newMeetingsList[dayGroup][p]);
            }
          }
          delete newMeetingsList[dayGroup];
        }
      }
      for (var dayGroup in newMeetingsList) {
        newMeetingsList[dayGroup] = _.sortBy(newMeetingsList[dayGroup], 'start_time_minutes');
      }
      return (newMeetingsList);

    },
    findCourseForMeeting: function(meeting) {
      for (var i = 0; i <DCS.schedule.added_sections.length; i++) {
        for (var p = 0; p < DCS.schedule.added_sections[i]['meetings'].length; p++) {
          var meetingToCompare = DCS.schedule.added_sections[i]['meetings'][p];
          if(meeting['location'] === meetingToCompare['location'] &&
             meeting['start_time'] === meetingToCompare['start_time'] &&
             meeting['end_time'] === meetingToCompare['end_time'] &&
             meeting['type'] === meetingToCompare['type']
            )
          return(
          {
            'subject': DCS.schedule.added_sections[i]['subject'],
            'number': DCS.schedule.added_sections[i]['number'],
            'title': DCS.schedule.added_sections[i]['title'],
            'url': DCS.schedule.added_sections[i]['url'],
            'section': DCS.schedule.added_sections[i]['section']
          });
        }
      }
    },
    sortAndAppendCalendar: function(calendar) {
      var dayOrder = {'M': 1, 'T': 2, 'W': 3, 'R': 4, 'F': 5};
      var days = Object.keys(calendar).filter(function(day) { return day.length == 1; });
      days = days.sort(function(day, otherDay) {
        return dayOrder[day] - dayOrder[otherDay];
      });
      days.forEach(function(dayChar) {
        DCS.schedule.appendEvents(dayChar, calendar[dayChar]);
      });
    },
    appendEvents: function(day, calendarItem) {
      var dayMap = {
        'M': 'Monday',
        'T': 'Tuesday',
        'W': 'Wednesday',
        'R': 'Thursday',
        'F': 'Friday',
      }
      var calendarContainer = document.getElementById('courseList');
      var dayContainer = document.createElement('div');
      var dayText = document.createElement('p');
      dayText.textContent = dayMap[day];
      dayContainer.className = 'dayContainer';
      dayContainer.appendChild(dayText);
      calendarContainer.appendChild(dayContainer);

      for (var i = 0; i < calendarItem.length; i++) {
        var course = DCS.schedule.findCourseForMeeting(calendarItem[i]);
        var eventContainer = document.createElement('div');
        var eventDetails = document.createElement('div');
        var eventTimeSpan = document.createElement('div');
        eventContainer.className = 'classContainer';
        eventDetails.className = 'classContent';
        eventTimeSpan.className = 'classTime';

        var courseContentContainer = document.createElement('div');
        var courseTitle = document.createElement('p');
        var courseCode = document.createElement('a');
        var courseSection = document.createElement('p');
        courseTitle.textContent = course['title'];
        courseTitle.className = 'courseTitle';
        courseCode.textContent = course['subject'] + " " + course['number'];
        courseCode.className = 'courseCode';
        courseCode.href = course['url'];
        courseSection.textContent = "(" + course['section'] + ")";
        courseSection.className = 'courseSection';
        courseContentContainer.appendChild(courseCode);
        courseContentContainer.appendChild(courseSection);
        courseContentContainer.appendChild(courseTitle);

        var courseEventDetails = document.createElement('div');
        var courseLocation = document.createElement('p');
        var courseType = document.createElement('p');
        courseLocation.textContent = "Location: " + calendarItem[i]['location'];
        courseLocation.className = 'courseLocation';
        courseType.textContent = "Meeting: " + calendarItem[i]['type'];
        courseType.className = 'courseType';
        courseEventDetails.appendChild(courseLocation);
        courseEventDetails.appendChild(courseType);

        var courseTime = document.createElement('p');
        courseTime.textContent = calendarItem[i]['start_time'] + " - " + calendarItem[i]['end_time'];
        courseTime.className = 'courseTime';

        eventDetails.appendChild(courseContentContainer);
        eventDetails.appendChild(courseEventDetails);
        eventTimeSpan.appendChild(courseTime);

        eventContainer.appendChild(eventDetails);
        eventContainer.appendChild(eventTimeSpan);
        calendarContainer.appendChild(eventContainer);
      }
    },
    /*  COME HERE  */
    _init: function() {
      this.PERIOD_MINUTES = window.PERIOD_MINUTES;
      this.added_sections = [];
      var calendarList = this.setupScheduleForTerm(window.TERM);
      if(calendarList)
        this.sortAndAppendCalendar(calendarList);
    }
}