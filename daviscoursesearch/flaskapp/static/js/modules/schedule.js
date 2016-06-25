import * as common from 'common'

var PERIOD_MINUTES = window.PERIOD_MINUTES;
var added_sections = [];

var setupScheduleForTerm = function(term) {
      var term_code = common.termCodeFromArr(term);
      var sectionsByTerm = _.find(window.ADDED_COURSES_BY_TERM, function(courses_by_term) {
        return courses_by_term[0] == term_code;
      });
      if(!sectionsByTerm) {
        return;
      }
      added_sections = sectionsByTerm[1]; // 1th element is list of sections, 0th is term
    }
var groupSectionMeetingsByDay = function() {
      var meetingsList = [];
      // should be called after setupSchedule to have added_sections populated
      added_sections.forEach(function(section) {
        section['meetings'].forEach(function(item) {
            meetingsList.push(item);
        });
      });

      var meetingsDayExpanded = [];
      // Expand meetings out to multiple objects with added 'day' key for grouping.
      meetingsList.forEach(function(meeting) {
        meeting.days.forEach(function(day) {
          var meetingForDay = Object.assign({}, meeting);
          delete meetingForDay['days'];
          meetingForDay['day'] = day;
          meetingsDayExpanded.push(meetingForDay);
        });
      });
      var meetingsByDay = _.groupBy(meetingsDayExpanded, 'day');

      for (day in meetingsByDay) {
        meetingsByDay[day] = _.sortBy(meetingsByDay[day], 'start_time_minutes');
      }
      return (meetingsByDay);
    }
var findCourseForMeeting = function(meeting) {
      for (var i = 0; i <added_sections.length; i++) {
        for (var p = 0; p < added_sections[i]['meetings'].length; p++) {
          var meetingToCompare = added_sections[i]['meetings'][p];
          if(meeting['location'] === meetingToCompare['location'] &&
             meeting['start_time'] === meetingToCompare['start_time'] &&
             meeting['end_time'] === meetingToCompare['end_time'] &&
             meeting['type'] === meetingToCompare['type']
            )
          return(
          {
            'subject': added_sections[i]['subject'],
            'number': added_sections[i]['number'],
            'title': added_sections[i]['title'],
            'url': added_sections[i]['url'],
            'section': added_sections[i]['section'],
            'id': added_sections[i]['id']
          });
        }
      }
    }
var sortAndAppendCalendar = function(calendar) {
      var dayOrder = {'M': 1, 'T': 2, 'W': 3, 'R': 4, 'F': 5};
      var days = Object.keys(calendar).filter(function(day) { return day.length == 1; });
      days = days.sort(function(day, otherDay) {
        return dayOrder[day] - dayOrder[otherDay];
      });
      days.forEach(function(dayChar) {
        appendEvents(dayChar, calendar[dayChar]);
      });
    }
var appendEvents = function(day, meetings) {
      var dayMap = {
        'M': 'Monday',
        'T': 'Tuesday',
        'W': 'Wednesday',
        'R': 'Thursday',
        'F': 'Friday',
      }
      var calendarContainer = document.getElementById('courseList');
      var cloneDay = document.getElementById("dayClone").cloneNode(true);
      var cloneDayContainer = cloneDay.getElementsByClassName("dayNode")[0];
      cloneDayContainer.setAttribute("day", day);
      cloneDayContainer.getElementsByClassName("dayText")[0].textContent = dayMap[day];
      cloneDayContainer.getElementsByClassName("classCount")[0].textContent = meetings.length + " classes";
      cloneDayContainer.getElementsByClassName("classCount")[0].setAttribute("courses", meetings.length);
      cloneDay.style.display = "block";
      cloneDay.id = "dayCloneCloned";
      meetings.forEach(function(meeting) {
        var course = findCourseForMeeting(meeting);
        var courseClone = document.getElementById("courseClone").cloneNode(true);
        var courseCloneContainer = courseClone.getElementsByClassName("courseNode")[0];
        courseCloneContainer.setAttribute("day", day);
        courseCloneContainer.setAttribute("courseID", course['id']);
        var courseLink = courseCloneContainer.getElementsByClassName("courseLink")[0];
        var courseTitle = courseCloneContainer.getElementsByClassName("courseTitle")[0];
        var courseLocation = courseCloneContainer.getElementsByClassName("courseLocation")[0];
        var courseType = courseCloneContainer.getElementsByClassName("courseType")[0];
        var courseTime = courseCloneContainer.getElementsByClassName("courseTime")[0];
        courseLink.href = course['url'];
        courseLink.textContent = course['subject'] + course['number'] + "  " + course['section'];
        courseTitle.textContent = course['title'];
        courseLocation.textContent = meeting['location'];
        courseType.textContent = meeting['prettyType'];
        courseTime.textContent = meeting['start_time'] + " - " + meeting['end_time'];
        courseClone.style.display = "block";
        cloneDayContainer.appendChild(courseClone);
        courseClone.id = "courseCloned";
      });
      calendarContainer.appendChild(cloneDay);
    }
var initTotalClassesAndUnits = function (term, year) {
      var totalClassesElement = document.getElementById("totalClasses");
      totalClassesElement.setAttribute("term", term);
      totalClassesElement.setAttribute("year", year);
      var courses = window.ADDED_COURSES;
      var termContained = false;
      var selectedCatalogue = courses.map(function(arr) {
        if(arr[0][0] == year && arr[0][1] == term) {
          termContained = true;
          return (arr);
        }
      });
      if(termContained) {
        var totalCourses = _.flatten(selectedCatalogue).filter(function (val) {
          return (typeof(val) === 'object');
        });
        var totalCoursesInt = totalCourses.length;
        var totalUnits = totalCourses.map(function(course) {
          return course['units_low'];
        });
        var total = 0;
        $.each(totalUnits,function() {
            total += this;
        });
        totalUnits = total;
        totalClassesElement.setAttribute("classesLength", totalCoursesInt);
        totalClassesElement.setAttribute("totalUnits", totalUnits);
        totalClassesElement.textContent = totalCoursesInt + " courses, " + totalUnits + " units";
      } else {
        totalClassesElement.textContent = "0 courses, " + "0 units";
        totalClassesElement.setAttribute("classesLength", 0);
        totalClassesElement.setAttribute("totalUnits", 0);
      }
    }
var delEventFromSchedule = function () {
      var id = parseInt(getAttribute("courseID"));
      var events = document.getElementsByClassName("courseNode");
      var filtered = $(events).filter(function(elem) {
        return (parseInt(getAttribute("courseID")) == id);
      });
      for (var i = 0; i < filtered.length; i++) {
        $(filtered[i]).remove();
        updateCourseLengths(filtered[i].getAttribute("day"));
      }
      updateMetaData(id);
    }
var updateMetaData = function (id) {
      var course = DCS.course.fetchSectionByAddedCourseGivenID(id);
      var contextTerm = parseInt(document.getElementById("totalClasses").getAttribute("term"));
      var contextYear = parseInt(document.getElementById("totalClasses").getAttribute("year"));
      if (course['term_year'] == contextYear && course['term_month'] == contextTerm) {
        var totalClassesContext = document.getElementById("totalClasses");
        var currentClassesLength = parseInt(totalClassesContext.getAttribute("classesLength"));
        var newCurrentClassesLength = currentClassesLength - 1;
        var currentUnits = parseInt(totalClassesContext.getAttribute("totalUnits"));
        var newCurrentUnits = currentUnits - course['units_low'];
        totalClassesContext.setAttribute("classesLength", newCurrentClassesLength);
        totalClassesContext.setAttribute("totalUnits", newCurrentUnits);
        totalClasses.textContent = newCurrentClassesLength + "  courses, " + newCurrentUnits + " units";
      }
    }
var updateCourseLengths = function (day) {
      var days = document.getElementsByClassName("dayNode");
      var chosenDay = $(days).filter(function () {
        return (getAttribute("day") === day);
      })
      var currentClassLength = parseInt(chosenDay[0].getElementsByClassName("classCount")[0].getAttribute("courses"));
      currentClassLength--;
      chosenDay[0].getElementsByClassName("classCount")[0].setAttribute("courses", currentClassLength);
      chosenDay[0].getElementsByClassName("classCount")[0].textContent = currentClassLength + "  classes";
      if (!currentClassLength) {
        $(chosenDay[0]).remove();
      }
    }
var generateScheduleDeletes = function () {
      var delContainers = document.getElementsByClassName("delAction");
      for (var i = 0; i < delContainers.length; i++) {
        var delBtn = delContainers[i].getElementsByClassName("delBtn")[0];
        delBtn.addEventListener("click", delEventFromSchedule);
      }
    }
export var _init = function() {
      initTotalClassesAndUnits(window.TERM[1], window.TERM[0]);
      setupScheduleForTerm(window.TERM);
      var sectionsByDay = groupSectionMeetingsByDay();
      if(sectionsByDay)
        sortAndAppendCalendar(sectionsByDay);
      generateScheduleDeletes();
    }
