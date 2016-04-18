var DCS = {
  common: {
    termCodeFromArr: function(term) {
      return term[0] + '' + term[1];
    },
    refreshWithNewParam: function(key, value) {
      var params = DCS.common.getUrlParameters();
      params[key] = value;
      var current_url = [location.protocol, '//', location.host, location.pathname].join('');
      window.location = current_url + '?' + $.param(params);
    },
    searchUrlForText: function(text) {
      return [location.protocol, '//', location.host, '/search', '?q=', encodeURIComponent(text).replace('%20', '+')].join('');
    },
    indefiniteArticleByLetter: {
      'A': 'an',
      'B': 'a',
      'C': 'a',
      'D': 'a',
      'F': 'an',
      'P': 'a',
      'N': 'a'
    },
    addCourseToDropDown: function(course) {
        var textOfAddedClasses = document.getElementById("addedClassesCounter");
        var totalClasses = parseInt(textOfAddedClasses.innerText);
        totalClasses++;
        textOfAddedClasses.textContent = totalClasses.toString();
        var newDropDownCourse = document.createElement("div");
        var newDropDownInnerCourse = document.createElement("div");
        var courseName = document.createElement("a");
        var courseCRN = document.createElement("p");
        courseName.href = course['url'];
        var delbtn = document.createElement("span");
        delbtn.setAttribute("data-courseid", course['id']);
        newDropDownCourse.className = "wrapper-block";
        newDropDownInnerCourse.className = "inner-wrapper-block";
        courseName.className = "text-medium";
        courseName.id = "text_medium_for_course_detail"
        delbtn.className = "dropdownunique";
        delbtn.id = "dropdownchange";
        courseName.textContent = course['subject'] +  " " + course['number'];
        delbtn.textContent = "Remove";
        newDropDownInnerCourse.appendChild(courseName);
        newDropDownInnerCourse.appendChild(delbtn);
        newDropDownCourse.appendChild(newDropDownInnerCourse);
        courseCRN.textContent = "CRN: " + course['crn'];
        courseCRN.className = "text-small";
        newDropDownCourse.appendChild(courseCRN);
        var dropdown = document.getElementById("schedule_dropdown");
        dropdown.appendChild(newDropDownCourse);
        var update_btns = document.getElementsByClassName('dropdownunique');
        for(var i = 0; i < update_btns.length; i++) {
          update_btns[i].addEventListener('click', DCS.common.updatedDelCourses.bind(this));
        }
    },
    delCourseToDropDown: function(courseID) {
      var textOfAddedClasses = document.getElementById("addedClassesCounter");
      var totalClasses = parseInt(textOfAddedClasses.innerText);
      totalClasses--;
      textOfAddedClasses.textContent = totalClasses.toString();
      var arrayOfWrapperBlocks = document.getElementsByClassName('wrapper-block');
      for (var i = 0; i < arrayOfWrapperBlocks.length; i++) {
        var spanTagID = arrayOfWrapperBlocks[i].querySelector(".inner-wrapper-block").querySelector("#dropdownchange").getAttribute("data-courseid");
        if(courseID == spanTagID) {
          document.getElementsByClassName('wrapper-block')[i].remove();
        }
      }
    },
    updatedDelCourses: function(e) {
      DCS.common.delCourse(e.target.dataset.courseid, DCS.common.delDropCourse.bind(e.target));
    },
    delDropCourse: function() {
      var textOfAddedClasses = document.getElementById("addedClassesCounter");
      var totalClasses = parseInt(textOfAddedClasses.innerText);
      totalClasses--;
      textOfAddedClasses.textContent = totalClasses.toString();
      this.parentNode.parentNode.style.display = 'none';
      //courseObject Deletion
      var arrayOfSections = document.getElementsByClassName('update_added_courses del_course_btn text-small');
      for (var i = 0; i < arrayOfSections.length; i++) {
        if(this.getAttribute("data-courseid") == arrayOfSections[i].getAttribute("data-courseid")) {
          DCS.common.delCourse(document.getElementsByClassName('update_added_courses del_course_btn text-small')[i].getAttribute("data-courseid"), DCS.course.handleDelCourse.bind(document.getElementsByClassName('update_added_courses del_course_btn text-small')[i]));
        }
      }
      //scheduleObject Deletion
      var scheduleArrayOfSections = document.getElementsByClassName('meeting');
      for(var i = 0; i < scheduleArrayOfSections.length; i++) {
        var metaDataOfSectionCourseID = scheduleArrayOfSections[i].childNodes[0].getAttribute("data-section_id");
        if(this.getAttribute("data-courseid") == metaDataOfSectionCourseID) {
            var previous = parseInt(metaDataOfSectionCourseID);
            var sectionInitial = DCS.schedule.findCourseById(DCS.schedule.added_sections, previous);
            DCS.common.delCourse(previous);
            var removeIndex = DCS.schedule.added_sections.map(function(item) { return item.id; }).indexOf(previous);
            removeIndex > -1 && DCS.schedule.added_sections.splice(removeIndex, 1);
            if(parseInt(DCS.schedule.added_sections.length) == 0) {
              DCS.common.presentDefaultScreen();
            } else {
              var sectionList = DCS.schedule.organizeSectionsByTimeAndDay(DCS.schedule.added_sections);
              DCS.schedule.populateSchedule(sectionList);
            }
        }
      }
    },
    presentDefaultScreen: function () {
      $('#day_table').remove();
      var textContainer = document.getElementById('schedule_content');
      var scheduleText = document.getElementsByClassName('header-medium pad');
      var scheduleTextDetail = document.createElement('p');
      scheduleText[0].className = 'defaultText';
      scheduleTextDetail.textContent = 'You currently have no classes added to your calendar 😣'
      scheduleTextDetail.className = 'text-medium';
      textContainer.appendChild(scheduleTextDetail);
      $('.document_wrapper').remove();
    },
    getUrlParameters: function() {
      var vars = {}, hash;
      var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
      for(var i = 0; i < hashes.length; i++)
      {
          hash = hashes[i].split('=');
          vars[hash[0]] = decodeURIComponent(hash[1]).replace('+', ' ');
      }
      return vars;
    },
    headerDropdown: function() {
      $('#calendar_dropdown').click(function(e) {
          e.stopPropagation();
          return false;
      });
      $('#settings_dropdown').click(function(e) {
          e.stopPropagation();
          return false;
      });
      $(document).click(function(e) {
          if(!$(e.target).parents('#schedule_container, #settings_container').length) {
            $('#schedule_container').fadeOut();
            $('#settings_container').fadeOut();
          }
      });


      $( "#calendar_dropdown" ).click(function() {
        $( "#schedule_container" ).toggle();
        if($( "#settings_container" ).is(":visible")) {
          $( "#settings_container" ).fadeOut( "fast", function() {
            // Animation complete.
          });
        }
      });
      $( "#settings_dropdown" ).click(function() {
        $( "#settings_container" ).toggle();
        if($( "#schedule_container" ).is(":visible")) {
          $( "#schedule_container" ).fadeOut( "fast", function() {
            // Animation complete.
          });
        }
      });
    },
    addCourse: function(course_id, callback) {
      endpoint = '/api/add_course';

      var form_data = new FormData();
      form_data.append('course_id', course_id);
      this.requestWithCallback(endpoint, form_data, callback);
    },
    delCourse: function(course_id, callback) {
      endpoint = '/api/del_course';

      var form_data = new FormData();
      form_data.append('course_id', course_id);
      this.requestWithCallback(endpoint, form_data, callback);
    },
    requestWithCallback: function(endpoint, form_data, callback) {
      var xhr = new XMLHttpRequest();
      xhr.onreadystatechange = function() {
        if (xhr.readyState == XMLHttpRequest.DONE) {
          if(xhr.status != 200) {
            console.log(xhr.response);
            return;
          }
          if(callback)
            callback();
        }
      };
      xhr.open('POST', endpoint);
      xhr.send(form_data);
    }
  },
  course: {
    calculateCourseProgression: function() {
        var impactedAreas = window.COURSE['impacted_areas'];
        var yourCurrentCompletionPerArea = window.STUDENT_COMPLETION;
        var selectedAreas = [];
        var resultData = [];
        var courseUnits = window.COURSE['units_low'];
        for (area in impactedAreas) {
            if(yourCurrentCompletionPerArea.hasOwnProperty(area)) {
                selectedAreas.push({'field': area, 'data': yourCurrentCompletionPerArea[area]});
            }
        }
        for (var i = 0; i < selectedAreas.length; i++) {
          var field = selectedAreas[i]['field'];
          var completionData = selectedAreas[i]['data'];
          if (completionData['completion'] == 1) {
            resultData.push({
              'field': field,
              'min': completionData['min'],
              'units': completionData['min'],
              'added': 0,
              'missing': 0,
              'complete': true
            });
          } else if ((courseUnits + completionData['units']) >= completionData['min']) {
            resultData.push({
              'field': field,
              'min': completionData['min'],
              'units': completionData['units'],
              'added': completionData['min'] - completionData['units'],
              'missing': 0,
              'complete': true
            });
          } else {
            resultData.push({
              'field': field,
              'min': completionData['min'],
              'units': completionData['units'],
              'added': courseUnits,
              'missing': completionData['min'] - courseUnits + completionData['units'],
              'complete': false
            });
          }
        }
        return (resultData);
    },
    loadCourseProgression: function () {
      var resultData = this.calculateCourseProgression();
      for (var i = 0; i < resultData.length; i++) {
        this.buildProgressPie(resultData[i]);
      }
    },
    buildProgressPie: function (obj) {
    var options =  {
      //Boolean - Whether we should show a stroke on each segment
      segmentShowStroke : true,

      //String - The colour of each segment stroke
      segmentStrokeColor : "#fff",

      //Number - The width of each segment stroke
      segmentStrokeWidth : 2,

      //Number - The percentage of the chart that we cut out of the middle
      percentageInnerCutout : 50, // This is 0 for Pie charts

      //Number - Amount of animation steps
      animationSteps : 100,

      //String - Animation easing effect
      animationEasing : "easeOutBounce",

      //Boolean - Whether we animate the rotation of the Doughnut
      animateRotate : true,

      //Boolean - Whether we animate scaling the Doughnut from the centre
      animateScale : false,

      //String - A legend template
      legendTemplate : "<ul class=\"<%=name.toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].label){%><%=segments[i].label%><%}%></li><%}%></ul>"
    }
      var data = [];
      if(obj['units']) {
        data.push({
          color:"#389897",
          highlight: "#469393",
          value: obj['units'],
          label: "Your units"
        });
      }
      if(obj['added']) {
        data.push({
            color:"#86DB5E",
            highlight: "#5bc12b",
            value: obj['added'],
            label: "Added units"
          });
      }
      if(obj['missing']) {
        data.push({
              color: "#7dd2d0",
              highlight: "#A4DFDE",
              value: obj['missing'],
              label: "Missing units"
          });
      }
      var divContainer = document.getElementById('progressContainer');
      var fullfilmentContainer = document.createElement('div');
      var fullfilmentCanvas = document.createElement('canvas');
      fullfilmentContainer.className = 'progressBlocks';
      fullfilmentContainer.id = obj['field'].replace(/\s/g, '');
      fullfilmentContainer.appendChild(fullfilmentCanvas);
      divContainer.appendChild(fullfilmentContainer);
      var ctx = fullfilmentContainer.childNodes[0].getContext("2d");
      var myDoughnutChart = new Chart(ctx).Doughnut(data,options);
      var fieldName = document.createElement('p');
      var completion = document.createElement('p');
      fieldName.className = 'progressTitle';
      fieldName.textContent = obj['field'];
      if (!obj['added'] && !obj['missing']) {
        completion.textContent = 'Complete';
        completion.className = 'complete';
      } else if (obj['added'] && obj['missing']) {
        var percent = String(((obj['units'] + obj['added']) / (obj['units'] + obj['added'] + obj['missing'])).toPrecision(2) * 100) + "%";
        completion.textContent = percent + ' after class';
        completion.className = 'notComplete';
      } else {
        completion.textContent = 'Complete after class';
        completion.className = 'complete';
      }
      fullfilmentContainer.appendChild(fieldName);
      fullfilmentContainer.appendChild(completion);
    },
    handleAddCourse: function() {
      this.parentNode.parentNode.getElementsByClassName('del_btn')[0].style.display = '';
      this.parentNode.style.display = 'none';
    },
    handleDelCourse: function() {
      this.parentNode.parentNode.getElementsByClassName('add_btn')[0].style.display = '';
      this.parentNode.style.display = 'none';

    },
    updateAddedCoursesOnClick: function(e) {
        var add_course = e.target.className.indexOf('add_course_btn') != -1;
        var del_course = !add_course;
        var section;
        if(add_course) {
          DCS.common.addCourse(e.target.dataset.courseid, this.handleAddCourse.bind(e.target));
          for (var i = 0; i < window.COURSE['sections'].length; i++) {
            if(window.COURSE['sections'][i]['id'] == parseInt(e.target.dataset.courseid)) {
              section = window.COURSE['sections'][i];
            }
          }
          DCS.common.addCourseToDropDown(section);
        }
        else {
          DCS.common.delCourse(e.target.dataset.courseid, this.handleDelCourse.bind(e.target));
          DCS.common.delCourseToDropDown(e.target.dataset.courseid);
        }
    },
    wire_add_del_btn: function(ele, section_id) {
      var ele_btn = ele.getElementsByTagName('span')[0];
      ele_btn.dataset.courseid = section_id;
      ele_btn.addEventListener('click', this.updateAddedCoursesOnClick.bind(this));
    },
    build_section_card: function(section, meetingToBold) {
      var section_template = document.getElementById('section_card_template');
      var sectionCardItem = section_template.getElementsByTagName('li')[0].cloneNode(true);
      sectionCardItem.getElementsByClassName('section_code')[0].innerText = section['section'] + " (" + section['available_seats'] + ' open seats)';
      sectionCardItem.getElementsByClassName('section_code')[0].className = 'text-large paddingBottom';
      var meetings_list = sectionCardItem.getElementsByClassName('section_meetings')[0];
      for(var m_idx = 0; m_idx < section['meetings'].length; m_idx++) {
        var meeting = section['meetings'][m_idx];
        var meeting_item = document.createElement('li');
        var meeting_time = document.createElement('p');
        meeting_item.className = 'text-medium';
        if(meeting['type'] === meetingToBold) {
          meeting_item.style.fontFamily = 'Bold';
          meeting_item.style.color = '#44CF5E';
          meeting_time.style.fontFamily = 'Bold';
          meeting_time.style.color = '#44CF5E';
        }
        var meetingFormat = this.mapMeetingType(meeting['type']);
        meeting_item.innerText = meetingFormat + ' @ ' + meeting['days'].join(', ');
        meeting_time.textContent = ' ' + meeting['start_time'] + ' - ' + meeting['end_time'];
        meeting_time.className = 'text-small';
        meeting_item.appendChild(meeting_time);
        meetings_list.appendChild(meeting_item);
      }

      var add_btn = sectionCardItem.getElementsByClassName('add_btn')[0];
      var del_btn = sectionCardItem.getElementsByClassName('del_btn')[0];
      this.wire_add_del_btn(add_btn, section['id']);
      this.wire_add_del_btn(del_btn, section['id']);
      if(section['id'] in window.ADDED_COURSES) {
        add_btn.style.display = 'none';
        del_btn.style.display = '';
      }
      return sectionCardItem;
    },
    fetchSectionByCRN: function (crn) {
        var sec  = window.COURSE['sections'].filter(function(section) {
            return section['crn'] == crn;
        })[0];
        return (sec);
    },
    fetchAllMeetings: function () {
      /* fetch all unique meetings and group */
      var sections = window.COURSE['sections'];
      var possibleMeetings = [];
      for (var i = 0; i < sections.length; i++) {
        var crn = sections[i]['crn'];
        var teacher = sections[i]['instructor'];
        for (var p = 0; p < sections[i]['meetings'].length; p++) {
          var meeting = sections[i]['meetings'][p];
          meeting['days'] = this.mapDays(meeting['days']);
          if (!possibleMeetings.length) {
            possibleMeetings.push({
              'type': meeting['type'],
              'crn': [sections[i]['crn']],
              'content': meeting,
              'teacher': teacher
            });
          }
          else {
            for (var z = 0; z < possibleMeetings.length; z++) {
              if(JSON.stringify(possibleMeetings[z]['content']) === JSON.stringify(meeting)) {
                possibleMeetings[z]['crn'].push(crn);
                break;
              }
              if(z == possibleMeetings.length-1)
              {
                possibleMeetings.push({
                  'type': meeting['type'],
                  'crn': [sections[i]['crn']],
                  'content': meeting,
                  'teacher': teacher
                });
                break;
              }
            }
          }
        }
      }
      return (possibleMeetings);
    },
    groupUniqueMeetings: function (meetings) {
      /* group by type */
      var groupedList = _.groupBy(meetings, function(meeting) {
        if (meeting['type'] == null) {
          meeting['type'] = 'TBA';
        }
        return meeting['type'];
      });
      return (groupedList)
    },
    convertMeetingsToList: function (groupedObject) {
      /* convert object to list */
      var groupedList = [];
      for (key in groupedObject) {
        groupedList.push({
          'type': key,
          'obj': groupedObject[key]
        });
      }
      return (groupedList);
    },
    appendSortedMeetingList: function (meetingClicked, meetings) {
      var indexOfType = _.pluck(meetings, 'type').indexOf(meetingClicked['type']);
      var meetingObject = meetings[indexOfType+1];
      var newMeetingID = meetingObject['type'];
      for (var i = indexOfType+1; i < meetings.length; i++) {
        if(document.getElementById(meetings[i]['type'])) {
          $(document.getElementById(meetings[i]['type'])).empty();
        }
      }
      var crnLength = _.pluck(meetingObject['obj'], 'crn')[0].length;
      var filteredList = [];
      for (var i = 0; i < meetingObject['obj'].length; i++) {
        var parentMeeting = meetingClicked;
        var childMeeting = meetingObject['obj'][i];
        if (this.compareSectionToMeeting(parentMeeting, childMeeting, meetingClicked['type']))
          filteredList.push(childMeeting);
      }
      if(crnLength > 1) {
        return ({'obj': filteredList, 'id': newMeetingID});
      } else {
        var sectionContainer = document.getElementById('course_section_container');
        var columnContainer = document.getElementById(newMeetingID);
        columnContainer.className = 'threectable';

        var filteredList = _.uniq(filteredList, function(item, key, a) {
            return item['crn'][0];
        });
        for (var i = 0; i < filteredList.length; i++) {
          var section = this.fetchSectionByCRN(filteredList[i]['crn'][0]);
          section = this.sanitizeSection(section);
          section = this.build_section_card(section, filteredList[i]['type']);
          columnContainer.appendChild(section);
        }
      }
    },
    sanitizeSection: function(section) {
      for (key in section) {
        if (key === 'meetings') {
          for (var i = 0; i < section[key].length; i++) {
            if(!section[key][i]['days'].length) {
              section[key][i]['days'] = ['TBA'];
            }
            for (attr in section[key][i]) {
              if(!section[key][i][attr]) {
                section[key][i][attr] = 'TBA';
              }
            }
          }
        }
        if (typeof(section[key]) === 'undefined') {
          section[key] = 'TBA';
        }
      }
      return (section);
    },
    meetingClickListener: function (e) {
      var meetingObject = {
        'type': e.getAttribute("data-type"),
        'start_time': e.getAttribute("data-start-time"),
        'end_time': e.getAttribute("data-end-time"),
        'days': e.getAttribute("data-days"),
        'location': e.getAttribute("data-location"),
        'teacher': e.getAttribute('data-teacher')
      }
      var meetingsSorted = this.buildSortedMeetingList();
      var filteredList = this.appendSortedMeetingList(meetingObject, meetingsSorted);
      if (filteredList && filteredList['obj']) {
        var sectionContainer = document.getElementById('course_section_container');
        var columnContainer = document.getElementById(filteredList['id']);
        columnContainer.className = 'threectable';
        for (var i = 0; i < filteredList['obj'].length; i++) {
          this.addMeetingToDOM(columnContainer, filteredList['obj'][i], 'hey');
        }
      }
    },
    compareSectionToMeeting: function (section, meeting, type) {
      var CRN = meeting['crn'][0];
      var parentSection = this.fetchSectionByCRN(CRN);
      var index = parentSection['meetings'].map(function(e) {
        return e.type;
      }).indexOf(type);
      if(index >= 0) {
        parentMeeting = parentSection['meetings'][index];
        if(section['end_time'] === parentMeeting['end_time'] &&
           section['location'] === parentMeeting['location'] &&
           section['start_time'] === parentMeeting['start_time'] &&
           _.isEqual(section['days'].split(','), parentMeeting['days']) &&
           section['type'] === parentMeeting['type'] &&
           section['instructor'] === parentMeeting['instructor'])
           return true;
      }
      return false;
    },
    addMeetingToDOM: function (container, meeting, meetingFuture) {
      for (obj in meeting['content']) {
        if(typeof(meeting['content'][obj]) === 'undefined') {
          meeting['content'][obj] = 'TBA';
        }
      }
      var teacher = meeting['teacher'];
      var cOfMeet = meeting['content'];
      var meetingBlock = document.createElement('div');
      var timeSpan = document.createElement('p');
      var daysOfWeek = document.createElement('p');
      var totalMeetings = document.createElement('p');
      var location = document.createElement('p');
      var instructor = document.createElement('p');
      instructor.textContent = "Taught by: " + teacher;
      var meetingFormatted = this.mapMeetingType(meeting['type']);
      timeSpan.textContent = meetingFormatted + " @ " + cOfMeet['start_time'] + " to " + cOfMeet['end_time'];
      daysOfWeek.textContent = "On: " + cOfMeet['days'].join(', ');
      totalMeetings.textContent = "Total possible "+ meetingFuture +": " + meeting['crn'].length;
      location.textContent = "@ " + cOfMeet['location'];
      meetingBlock.className = 'lecturechild';
      instructor.className = 'text-medium';
      timeSpan.className = 'text-large';
      daysOfWeek.className = 'text-small';
      totalMeetings.className = 'text-small';
      location.className = 'text-small';
      meetingBlock.appendChild(timeSpan);
      meetingBlock.appendChild(instructor);
      meetingBlock.appendChild(daysOfWeek);
      meetingBlock.appendChild(location);
      meetingBlock.appendChild(totalMeetings);
      meetingBlock.dataset.startTime = cOfMeet['start_time'];
      meetingBlock.dataset.endTime = cOfMeet['end_time'];
      meetingBlock.dataset.type = cOfMeet['type'];
      meetingBlock.dataset.location = cOfMeet['location'];
      meetingBlock.dataset.days = cOfMeet['days'];
      meetingBlock.dataset.teacher = teacher;
      meetingBlock.addEventListener("click", function() {
        DCS.course.meetingClickListener(this);
      }, false);
      container.appendChild(meetingBlock);
    },
    mapMeetingType: function(meeting) {
      switch(meeting) {
        case ("LEC"):
          return ("Lecture");
        case ("L/D"):
          return ("Lab/Discussion");
        case ("LAB"):
          return ("Lab");
        case ("WRK"):
          return ("Work");
        case ("LIS"):
          return ("Listening");
        case ("DIS"):
          return ("Discussion");
        case ("F-V"):
          return ("Film Viewing");
        case ("REC"):
          return ("Recording");
        case ("PRJ"):
          return ("Project");
        case("SEM"):
          return ("Seminar");
        case("TUT"):
          return ("Tutorial");
        default:
          return (meeting);
      }
      return (meeting);
    },
    mapDays: function(days) {
      days = days.map(function(obj){
        switch(obj) {
          case ('M'):
            return ('Monday');
            break;
          case ('T'):
            return ('Tuesday');
            break;
          case ('W'):
            return ('Wednesday');
            break;
          case ('R'):
            return ('Thursday');
            break;
          case ('F'):
            return ('Friday');
            break;
          default:
            return obj;
            break;
         }
      });
      return (days);
    },
    buildSortedMeetingList: function () {
      var meetings = this.fetchAllMeetings();
      meetings = this.groupUniqueMeetings(meetings);
      meetings = this.convertMeetingsToList(meetings);
      meetings = _.sortBy(meetings, 'obj');
      return (meetings);
    },
    initializeMeetings: function (meetings) {
      var sectionContainer = document.getElementById('course_section_container');
      var columnContainer = document.createElement('div');
      columnContainer.className = 'threectable';
      columnContainer.id = meetings[0]['type'];
      columnContainerArray = meetings.map(function(obj) {
        return obj['type'];
      });
      if(meetings.length == 1) {
        for (var i = 0; i < meetings[0]['obj'].length; i++) {
          var crn = meetings[0]['obj'][i]['crn'][0];
          var section = this.fetchSectionByCRN(crn);
          section = this.build_section_card(section, columnContainer.id);
          columnContainer.appendChild(section);
        }
        sectionContainer.appendChild(columnContainer);
        return;
      }
      for (var i = 0; i < meetings[0]['obj'].length; i++) {
        this.addMeetingToDOM(columnContainer, meetings[0]['obj'][i], meetings[1]['obj'][i]['type']);
      }
      sectionContainer.appendChild(columnContainer);
      for (var i = 1; i < columnContainerArray.length; i++) {
        var columnContainer = document.createElement('div');
        columnContainer.className = 'threectable';
        columnContainer.id = columnContainerArray[i];
        var detailText = document.createElement('p');
        detailText.textContent = "Choose a " + this.mapMeetingType(columnContainerArray[i-1]);
        detailText.className = 'text-medium centerTextForMeeting';
        columnContainer.appendChild(detailText);
        sectionContainer.appendChild(columnContainer);
      }
    },
    loadSectionsDriver: function () {
      var meetings = this.buildSortedMeetingList();
      this.initializeMeetings(meetings);
    },
    onInstructorChange: function() {
      $("#section_list li").each(function() {
          $(this).remove();
      });
    },
    initialpopulateTeacher: function() {
      var selection_list = [];
      for(var p = 0; p < window.COURSE['grades'].length; p++){
        if (!selection_list.length){
          selection_list.push(window.COURSE['grades'][p]['instructor']);
        } else {
            if (selection_list.indexOf(window.COURSE['grades'][p]['instructor']) == -1) {
              selection_list.push(window.COURSE['grades'][p]['instructor']);
            }
        }
      }
      for (teacher in selection_list) {
        $('#select_teacher_per_term_data').append($("<option></option>").attr("value", selection_list[teacher]).text(selection_list[teacher]));
      }
      selection_list = [];
      if(!$('#select_teacher_per_term_data').children('option').length){
        $("#instructor_analytics").hide();
      }
    },
    populateTeacher: function() {
      var flag = true;
      $('#grade_spread').empty();
      $('#per_term_data').find('option').remove().end();
        var instructor = $("#select_teacher_per_term_data").find('option:selected').text();
        for (grade in window.COURSE['grades']) {
          if(window.COURSE['grades'][grade]['instructor'] === instructor){
            var quarter_grade = window.COURSE['grades'][grade];
            var term_name = "";
            switch(quarter_grade['term_month']) {
              case 10:
                term_name = "Fall";
                break;
              case 1:
                term_name = "Winter";
                break;
              case 3:
                term_name = "Spring";
                break;
              default:
                term_name = null;
                break;
            }
            $('#per_term_data').append($("<option></option>").attr("value", quarter_grade['term_month']).text(term_name + ", " + quarter_grade['term_year']));
            for (section_grade in window.COURSE['grades']){
              if(flag && instructor === window.COURSE['grades'][section_grade]['instructor'] && quarter_grade['term_month'] === window.COURSE['grades'][section_grade]['term_month'] && quarter_grade['term_year'] === window.COURSE['grades'][section_grade]['term_year']) {
                this.populateTerm();
                flag = false;
              }
            }
          }
        }
        if (!$("#per_term_data option").length) {
          $('#per_term_data').append($("<option></option>").attr("value", null).text("NO DATA"));
          $('#grade_spread').append("<p>No data, sorry!</p>");
          $('#display_grade_spread').remove();
        }

    },
    populateTerm: function() {
      var flag = true;
      $('#grade_spread').empty();
      var instructor = $("select[name='historical_data_seperate']").find('option:selected').text();
      var term = $("select[name='fetch_per_term_data']").find('option:selected');
      if(term === "NO DATA"){
        $('#grade_spread').append("<p>No data, sorry!</p>");
      } else {
        for (section_grade in window.COURSE['grades']){
          if(flag && instructor === window.COURSE['grades'][section_grade]['instructor'] && term.val() === String(window.COURSE['grades'][section_grade]['term_month']) && term.text().substring(term.text().length-4, term.text().length) === String(window.COURSE['grades'][section_grade]['term_year'])) {
              flag = false;
          }
        }
      }
      this.loadGraph();
    },
    loadGraph: function() {
        var appendGradesHere = document.getElementById('appendGrades');
        appendGradesHere.innerHTML = "";
        var instructor = $("#select_teacher_per_term_data option:selected").text();
        var term_spec = $("select[name='fetch_per_term_data']").find('option:selected');
        var term = term_spec.val();
        var year = term_spec.text().substring(term_spec.text().length-4, term_spec.text().length);
        for (grade_spread in window.COURSE['grades']){
          if(instructor === window.COURSE['grades'][grade_spread]['instructor'] && term === String(window.COURSE['grades'][grade_spread]['term_month']) && year === String(window.COURSE['grades'][grade_spread]['term_year'])) {
              var letters = window.COURSE['grades'][grade_spread]['letters'];
              var percentages = window.COURSE['grades'][grade_spread]['distributions'];
              var counts = window.COURSE['grades'][grade_spread]['counts'];
              for (var i = 0; i < letters.length; i++) {
                var gradeBlock = document.createElement('div');
                var bigLetter = document.createElement('p');
                var gradeStats = document.createElement('p');
                gradeBlock.className = 'gradeBlock';
                bigLetter.className = 'gradeText';
                gradeStats.className = 'gradeDataText';
                bigLetter.textContent = letters[i];
                gradeStats.textContent = counts[i] + " students (" + percentages[i] + "%) ";
                if(letters[i] === window.COURSE['grades'][grade_spread]['avg_letter_grade']) {
                  bigLetter.style.color = '#50E3C2';
                  gradeStats.style.color = '#50E3C2';
                  gradeBlock.style.backgroundColor = '#303030';
                }
                gradeBlock.appendChild(bigLetter);
                gradeBlock.appendChild(gradeStats);
                appendGradesHere.appendChild(gradeBlock);
              }
              /*var bar_chart_data = {
                labels : grade_letters,
                datasets : [
                  {
                    fillColor : "#5AA3E8" ,
                    strokeColor : "#5AA3E8",
                    highlightFill: "#447DB3",
                    highlightStroke: "#447DB3",
                    data : window.COURSE['grades'][grade_spread]['distributions']
                  },
                ],
                highlightLetterIdx: window.COURSE['grades'][grade_spread]['letters'].indexOf(window.COURSE['grades'][grade_spread]['avg_letter_grade'])
              };
              var ctx = $("#display_grade_spread").get(0).getContext("2d");
              Chart.defaults.global.scaleLabel = "   <%=value%>";
              var finalspread = new Chart(ctx).Bar(bar_chart_data, {
                responsive : true,
                scaleLabel: "<%=value%>%",
                barStrokeWidth: 1,
                tooltipTemplate: "<%if (label){%><%=label %> <%}%><%= value + '%' %><%= ' (' + Math.round((value/100)*window.COURSE['total_max_enrollment']) + ' students)'%>",

              });
              var avg_bar_idx = bar_chart_data['highlightLetterIdx'];
              if(avg_bar_idx in finalspread.datasets[0].bars) {
                finalspread.datasets[0].bars[avg_bar_idx].fillColor = "#42D680";
                finalspread.datasets[0].bars[avg_bar_idx].strokeColor = "#42D680";
                finalspread.datasets[0].bars[avg_bar_idx].highlightFill = "#30B065";
                finalspread.datasets[0].bars[avg_bar_idx].highlightStroke = "#30B065";
                finalspread.datasets[0].bars[avg_bar_idx].label = "Avg: " + finalspread.datasets[0].bars[avg_bar_idx].label;
                finalspread.update();
              }
              $(".canvas_map_2").empty();
              for (distrib_idx in window.COURSE['grades'][grade_spread]['distributions']) {
                var letter = window.COURSE['grades'][grade_spread]['letters'][distrib_idx];
                var indefinite_article = 'a';
                if(letter.charAt(0) in DCS.common.indefiniteArticleByLetter) {
                  indefinite_article = DCS.common.indefiniteArticleByLetter[letter.charAt(0)];
                }

                $(".canvas_map_2").append("<p class = 'text-medium'>"
                  + parseInt(window.COURSE['grades'][grade_spread]['counts'][distrib_idx])
                  + " students got " + indefinite_article + " "
                  + window.COURSE['grades'][grade_spread]['letters'][distrib_idx] + "</p>")
              }*/
          }
        }
    },
    setupEnrollment: function() {
      var enrollment_samples = window.COURSE['live_enrollment'];
      if(window.COURSE['live_enrollment'].length == 0) {
        if(window.COURSE['historical_enrollment'].length == 0){
          return;
        }
        else {
          enrollment_samples = window.COURSE['historical_enrollment']['samples'];
        }
      }
      var times_formatted = enrollment_samples.map(function(enrollment) {
        var date = new Date(enrollment['timestamp'] * 1000);
        return date.toLocaleDateString();
      });

      var step = Math.floor(times_formatted.length / this.ENROLLMENT_NUM_TICKS);
      if (step > 1) {
        for(var i = 0; i < times_formatted.length; i++) {
          if(i % step != 0) {
            times_formatted[i] = '';
          }
        }
      }

      var enrollment_counts = enrollment_samples.map(function(enrollment) {
        return enrollment['enrolled_seats'] + enrollment['waitlist_length'];
      });

      var peak_enrollment = Math.max.apply(null, enrollment_counts);
      if(peak_enrollment < window.COURSE['total_max_enrollment']) {
        peak_enrollment = window.COURSE['total_max_enrollment'];
      }
      var line_chart_data = {
        labels: times_formatted,
        datasets: [
          {
            fillColor: "rgba(220,220,220,0.15)",
            strokeColor: "#63a2c3",
            pointColor: "rgba(220,220,220,1)",
            pointStrokeColor: "#fff",
            pointHighlightFill: "#fff",
            pointHighlightStroke: "rgba(220,220,220,1)",
            data: enrollment_counts,
          }
        ]
      };

      var enrollment_canvas = document.getElementById('enrollment_canvas');
      var ctx = enrollment_canvas.getContext("2d");
      Chart.defaults.global.scaleLabel = "   <%=value%>";

      Chart.types.Line.extend({
        name: "EnrollmentLine",
        draw: function() {
          Chart.types.Line.prototype.draw.apply(this, arguments);
          var x_0 = this.scale.xScalePaddingLeft;
          var text_x_0 = this.scale.width - 10;
          var y_0 = this.scale.calculateY(this.options.max_enrollment);
          this.chart.ctx.fillStyle = '#3f5464';
          this.chart.ctx.font = this.scale.font;
          this.chart.ctx.textAlign = 'right';
          this.chart.ctx.textBaseline = 'bottom';
          var text = 'Max';
          if(this.options.waitlist_length != 0) {
            text = this.options.waitlist_length + ' on waitlist';
          }
          this.chart.ctx.fillText(text, text_x_0, y_0 );
          this.chart.ctx.lineWidth = this.scale.gridLineWidth;
          this.chart.ctx.strokeStyle = 'rgba(18, 149, 216, 0.5)';
          this.chart.ctx.beginPath();
          this.chart.ctx.moveTo(x_0, y_0);
          this.chart.ctx.lineTo(this.scale.width, y_0);
          this.chart.ctx.stroke()
          this.chart.ctx.closePath();
        }
      });
      var steps = 10;
      window.enrollment_chart = new Chart(ctx).EnrollmentLine(line_chart_data, {
        max_enrollment: window.COURSE['total_max_enrollment'],
        waitlist_length: window.COURSE['total_waitlist_length'],
        responsive: false,
        showTooltips: false,
        pointDot: false,
        animation: false,
        datasetStroke: false,
        scaleShowGridLines: false,
        scaleOverride: true,
        scaleSteps: steps,
        scaleStepWidth: peak_enrollment  / steps,
        scaleStartValue: 0
      });
    },
    patch_css: function() {
      $( "#course_sections .sec_ctr:nth-last-child(1)" ).css('border-bottom', 'none');
      if(!(window.COURSE['sections'].length%2)) {
        $( "#course_sections .sec_ctr:nth-last-child(2)" ).css('border-bottom', 'none');
      }
    },
    _init: function() {
      this.loadSectionsDriver();
      this.loadCourseProgression();
      this.ENROLLMENT_NUM_TICKS = 10;
      this.setupEnrollment();
      this.initialpopulateTeacher();
      if($("#instructor_analytics").css('display') != 'none') {
        this.populateTeacher();
      }
      this.patch_css();
      $("#section_instructor_select").change(this.onInstructorChange.bind(this));
      $("#select_teacher_per_term_data").change(this.populateTeacher.bind(this));
      $("#per_term_data").change(this.populateTerm.bind(this));
    },
  },
  results: {
    onFilterChange: function(e) {
      var filter_link = e.target.parentNode.getElementsByTagName('a')[0];
      if(!filter_link.click) {
        window.location = filter_link.getAttribute('href');
        return;
      }
      filter_link.click();
    },
    onTermChange: function(e) {
      var key = e.target.name;
      var value = e.target.selectedOptions[0].value;
      DCS.common.refreshWithNewParam(key, value);
    },
    _init: function() {
      var filter_checkboxes = document.getElementsByClassName('filter_checkbox');
      for(var i = 0; i < filter_checkboxes.length; i++) {
        filter_checkboxes[i].addEventListener('change', this.onFilterChange);
      }
    }
  },
  user_settings: {
    _init: function() {
      DCS['signup']._init();
      var remove_major_btns = document.getElementsByClassName('remove_major');
      for(var i = 0; i < remove_major_btns.length; i++) {
        var btn = remove_major_btns[i];
        btn.addEventListener('click', DCS['signup'].removeMajor);
      }
    }
  },
  instructor: {
    _init: function() {
    }
  },
  signup: {
    removeMajor: function(e) {
      e.target.parentNode.remove();
    },
    addMajor: function(e) {
      var new_major_select_container = this.major_select_container.cloneNode(true);
      var major_select = new_major_select_container.getElementsByClassName('major_select')[0];
      major_select.name = 'major_' + (Math.floor(Math.random() * 100000)).toString();

      var major_options = major_select.getElementsByTagName('option');
      for(var i = 0; i < major_options.length; i++) {
        major_options[i].selected = false;
      }

      var remove_major_btn = new_major_select_container.getElementsByClassName('remove_major')[0];
      remove_major_btn.style.display = '';
      remove_major_btn.addEventListener('click', this.removeMajor.bind(this));

      this.major_input_container.appendChild(new_major_select_container);
    },
    _init: function() {
      this.major_input_container = document.getElementById('major_input_container');
      this.major_select_container = document.getElementsByClassName('major_select_and_remove')[0];

      var add_major_btn = document.getElementById('add_major');
      add_major_btn.addEventListener('click', this.addMajor.bind(this));
    }
  },
  schedule: {
    handleToggleButtons: function (sections) {
      var quarters = [
        'SPR',
        'SUM1',
        'SUM2',
        'FAL',
      ];
      var forward = document.getElementById('quarterfwd');
      var backward = document.getElementById('quarterbcwd');
      var quarterInsertContainer = document.getElementById('quarterInsert');
      forward.addEventListener("click", function(){
        var idx = quarterInsertContainer.getAttribute("quarterIndex");
        idx = parseInt(idx);
        $('#quarterInsert').empty();
        if((idx+1) > 3) {
          var quarterToAppend = document.createTextNode(String(quarters[0]));
          quarterInsertContainer.appendChild(quarterToAppend);
          quarterInsertContainer.setAttribute("quarterIndex", 0);
        } else {
          var quarterToAppend = document.createTextNode(String(quarters[idx+1]));
          quarterInsertContainer.appendChild(quarterToAppend);
          quarterInsertContainer.setAttribute("quarterIndex", idx+1);
        }
      });
      backward.addEventListener("click", function(){
        var idx = quarterInsertContainer.getAttribute("quarterIndex");
        idx = parseInt(idx);
        $('#quarterInsert').empty();
        if(idx == 0) {
          var quarterToAppend = document.createTextNode(String(days[4]));
          quarterInsertContainer.setAttribute("quarterIndex", 4);
          quarterInsertContainer.appendChild(quarterToAppend);
        } else if (idx == 1) {
          var quarterToAppend = document.createTextNode(String(days[0]));
          quarterInsertContainer.appendChild(quarterToAppend);
          quarterInsertContainer.setAttribute("quarterIndex", 0);
        } else {
          var quarterToAppend = document.createTextNode(String(days[idx-1]));
          quarterInsertContainer.appendChild(quarterToAppend);
          quarterInsertContainer.setAttribute("quarterIndex", idx-1);
        }

      });
    },
    sectionHasMeeting: function(section, alt_meeting) {
      for(var idx in section['meetings']) {
        var meeting_2 = JSON.parse(JSON.stringify(section['meetings'][idx]));
        delete meeting_2['conflicts_by_day'];
        delete meeting_2['offset'];
        if(JSON.stringify(alt_meeting) == JSON.stringify(meeting_2)) {
          return true;
        }
      }
      return false;
    },
    storeUniqueMeetingsInAltSections: function(sectionID) {
      var current_section = this.findCourseById(DCS.schedule.added_sections, sectionID);
      var altsections = current_section['alt_sections'];
      for(var idx in altsections) {
        var altsection = altsections[idx];
        var unique_meetings = [];
        for(var meeting_idx in altsection['meetings']) {
          var alt_meeting = altsection['meetings'][meeting_idx];
          if(!this.sectionHasMeeting(current_section, alt_meeting)) {
            unique_meetings.push(alt_meeting);
          }
        }
        var cur_section = DCS.schedule.added_sections.filter(function(section) {
          return section['id'] == current_section['id'];
        })[0];

        cur_section['alt_sections'][idx]['unique_meetings'] = unique_meetings;
      }
    },
    addClassToDOM: function(course) {
      /* construct specific course object for dom */
      var courseSpec = document.createElement('div');
      courseSpec.setAttribute("courseID", course['id']);
      var courseSpecText = document.createElement('p');
      var courseSpecTextDetail = document.createElement('p');
      var courseSpecTextCRN = document.createElement('p');
      courseSpecTextCRN.textContent = 'CRN: ' + course['crn'] + ' ';
      courseSpecTextCRN.className = 'text-medium';
      courseSpecText.textContent = course['subject'];
      courseSpecText.textContent += " " + course['number'];
      courseSpecText.className = "courseSpecText text-medium padded_content";
      courseSpecTextDetail.textContent = " Section: " + course['section'];
      courseSpecTextDetail.textContent += " (" + course['title'] + ") ";
      courseSpecTextDetail.className = 'courseSpecTextDetail text-small';
      courseSpec.appendChild(courseSpecText);
      courseSpec.appendChild(courseSpecTextDetail);
      courseSpec.appendChild(courseSpecTextCRN);
      courseSpec.className = "courseSpecContainer";
      return (courseSpec);
    },
    buildListOfClasses: function(courses) {
      /*construct the list of classes in your schedule
      , add to DOM */
      var courseOverviewContainer = document.getElementById("coursedetail");
      var courseOverviewContainerInner = document.createElement('div');
      courseOverviewContainerInner.className = "overhead_container";
      var textTitle = document.createElement('p');
      textTitle.textContent = "Your courses";
      textTitle.className = 'courseoverviewPill text-large';
      courseOverviewContainerInner.appendChild(textTitle);
      for (course in courses){
        var courseSpec = this.addClassToDOM(courses[course]);
        courseOverviewContainerInner.appendChild(courseSpec);
        courseOverviewContainerInner.id = "uniqueFlagger";
      }
      courseOverviewContainer.appendChild(courseOverviewContainerInner);
    },
    markMeetingConflict: function(meeting, other_meeting, other_meeting_course_id) {
      for(var j = 0; j < other_meeting.days.length; j++) {
          var day = other_meeting.days[j];
          if(meeting.days.indexOf(day) != -1) {
            if( (other_meeting.start_time_minutes <= meeting.end_time_minutes
                  && other_meeting.start_time_minutes >= meeting.start_time_minutes)
                ||
                (meeting.end_time_minutes >= other_meeting.start_time_minutes
                  && meeting.end_time_minutes <= other_meeting.end_time_minutes))
            {
              if(meeting['conflicts_by_day'][day].indexOf(other_meeting_course_id) == -1) {
                meeting['conflicts_by_day'][day].push(other_meeting_course_id);
              }
            }

          }
      }
      return meeting;
    },
    markMeetingsConflicts: function(sections_by_time_day, meeting, meeting_course_id) {
      for(var time in sections_by_time_day){
        var sections_by_day = sections_by_time_day[time]['sections_by_day'];
        for(var day in sections_by_day) {
          var sections = sections_by_day[day]['sections'];
          for(var i in sections) {
            var section = sections[i]['section'];
            if(section['id'] == meeting_course_id) {
              continue;
            }
            var other_meeting = sections[i]['meeting'];
            this.markMeetingConflict(meeting, other_meeting, section['id']);
          }
        }
      }
    },
    annotateConflicts: function(sections_by_time_day) {
      for(var time in sections_by_time_day){
        var sections_by_day = sections_by_time_day[time]['sections_by_day'];
        for(var day in sections_by_day) {
          var sections = sections_by_day[day]['sections'];
          for(var i in sections) {
            var meeting = sections[i]['meeting'];
            var section = sections[i]['section'];
            this.markMeetingsConflicts(sections_by_time_day, meeting, section['id']);
          }
        }
      }
    },
    formatScheduleTime: function(minutes_since_midnight) {
      var hours = Math.floor(minutes_since_midnight / 60);
      var minutes = minutes_since_midnight % 60;
      var meridian = 'AM';

      if(hours >= 12) {
        meridian = 'PM';
        if(hours > 12) {
          hours = hours - 12;
        }
      }

      if(hours < 10) {
        hours = '0' + hours;
      }

      if(minutes < 10) {
        minutes = '0' + minutes;
      }

      return hours.toString() + ':' + minutes.toString() + ' ' + meridian;
    },
    timeRangeForMeetings: function(meetings, period_minutes) {
      var min_start_time = 1441; // one more minute than a full day
      var max_end_time = 0;

      for(var i = 0; i < meetings.length; i++) {
        var meeting = meetings[i];
        if(meeting['start_time_minutes'] < min_start_time) {
          min_start_time = meeting['start_time_minutes'];
        }
        if(meeting['end_time_minutes'] > max_end_time) {
          max_end_time = meeting['end_time_minutes'];
        }
      }
      if(min_start_time % period_minutes != 0) {
        // nearest 30 min increment before start time
        min_start_time = 30 * Math.floor(min_start_time / 30);
      }
      if(max_end_time % period_minutes != 0) {
        max_end_time = 30 * Math.floor(max_end_time / 30);
      }

      var time_range = [];
      for(var minutes = min_start_time; minutes <= max_end_time; minutes += period_minutes) {
        time_range.push({
          minutes: minutes,
          minutes_formatted: this.formatScheduleTime(minutes)
        });
      }
      return time_range;
    },
    timeRangeForSections: function(sections, period_minutes) {
      if(period_minutes === undefined) {
        period_minutes = 30;
      }

      var all_meetings = sections.map(function(section){
        return section['meetings'];
      }).reduce(function(previousValue, currentValue) {
        return previousValue.concat(currentValue);
      });

      return this.timeRangeForMeetings(all_meetings, period_minutes);
    },
    meetingExists: function(meeting, section, local_meetings) {
      for(var meeting_idx in local_meetings) {
        var other_meeting = local_meetings[meeting_idx];
        if(other_meeting['section']['subject'] == section['subject']
          && other_meeting['section']['number'] == section['number']
          && other_meeting['meeting']['start_time_minutes'] == meeting['start_time_minutes']
          && other_meeting['meeting']['end_time_minutes'] == meeting['end_time_minutes']) {
          return true;
        }
      }
      return false;
    },
    sectionsOnDayAndTime: function(sections, day, minutes_since_midnight, z_index) {
      var local_meetings = [];

      for(var i = 0; i < sections.length; i++) {
        var section = sections[i];

        for(var j = 0; j < section.meetings.length; j++) {
          var meeting = section['meetings'][j];
          if(this.meetingExists(meeting, section, local_meetings)) {
            continue;
          }

          if(meeting['days'].indexOf(day) != -1
            && meeting['start_time_minutes'] >= minutes_since_midnight
            && meeting['start_time_minutes'] < minutes_since_midnight + this.PERIOD_MINUTES) {
            z_index += 1;
            meeting['offset'] = (meeting['start_time_minutes'] - minutes_since_midnight) / window.PERIOD_MINUTES;
            meeting['conflicts_by_day'] = {};
            for(var k in window.DAYS) {
              meeting['conflicts_by_day'][window.DAYS[k]] = []
            }
            local_meetings.push({
              'section': section,
              'meeting': meeting,
              'z_index': z_index
            });
          }
        }
      }
      return local_meetings;
    },
    organizeSectionsByTimeAndDay: function(sections) {
      var sections_by_time_and_day = {};
      var time_range = this.timeRangeForSections(sections);
      var z_index = 1;
      for(var i = 0; i < time_range.length; i++) {
        var time = time_range[i];
        var minutes = time['minutes'];
        var time_frmt = time['minutes_formatted'];

        var sections_by_day = {};
        for(var j = 0; j < window.DAYS.length; j++) {
          var day = window.DAYS[j];
          sections_by_day[day] = {
            'sections': this.sectionsOnDayAndTime(sections, day, minutes, z_index)
          };
          if(sections_by_day[day]['sections'].length > 0) {
            z_index = sections_by_day[day]['sections'][0]['z_index'];
          }
        }

        sections_by_time_and_day[minutes] = {
          'time_frmt': time['minutes_formatted'],
          'sections_by_day': sections_by_day
        };
      }
      this.annotateConflicts(sections_by_time_and_day)
      return sections_by_time_and_day;
    },
    sectionArrayFromSectionsTimeDay: function(sections_by_time_day) {
      var sections = [];

      for(var time in sections_by_time_day) {
        var sections_by_day = sections_by_time_day[time]['sections_by_day'];
        for(var day in sections_by_day) {
          var local_sections = sections_by_day[day]['sections'];
          for(var section_idx in local_sections) {
            var section = local_sections[section_idx]['section'];
            sections.push(section);
          }
        }
      }

      return sections;
    },
    replaceSectionRemote: function(old_section_id, new_section_id) {
      DCS.common.addCourse(new_section_id);
      DCS.common.delCourse(old_section_id);
    },
    findCourseById: function(array, id) {
      return($.grep(array, function(f){ return f.id == parseInt(id); })[0]);
    },
    onFilterArrayNegate: function(array, id) {
      return($.grep(array, function(f){ return f.id != parseInt(id); }));
    },
    constructCourseTitleOnCard: function (section) {
      /* given a section, construct the class code, section times and details
      and add this to the DOM */
      var courseDetail = document.createElement('div');
      courseDetail.id = 'coursewrapper';
      var course_wrapper_div = document.createElement('div');
      var titleCodeContainer = document.createElement('div');
      titleCodeContainer.className = "main_header_container";
      var classCode = document.createElement('p');
      classCode.textContent = section['subject'] + " " + section['number'];
      classCode.className = "sticky_header_font text-large";
      var dropSpan = document.createElement('p');
      dropSpan.textContent = "(" + section['drop_time'] + " drop)";
      dropSpan.className = "drop_span text-medium";
      classCode.appendChild(dropSpan);
      var classDescription = document.createElement('p');
      classDescription.textContent = section['description'];
      classDescription.className = "class_description text-medium";
      titleCodeContainer.appendChild(classCode);
      titleCodeContainer.appendChild(classDescription);
      courseDetail.appendChild(titleCodeContainer);
      return (courseDetail);
    },
    constructMeetingDetailsOnCard: function(container, meetingObject) {
      var perMeetingLocation = document.createElement('p');
      perMeetingLocation.textContent = meetingObject['location'];
      perMeetingLocation.className = "per_meeting_location text-small";
      var perMeetingStartTime = document.createElement('p');
      perMeetingStartTime.textContent = meetingObject['start_time'];
      perMeetingStartTime.className = "per_meeting_location text-small";
      var perMeetingEndTime = document.createElement('p');
      perMeetingEndTime.textContent = meetingObject['end_time'];
      perMeetingEndTime.className = "per_meeting_location text-small";
      container.appendChild(perMeetingLocation);
      container.appendChild(perMeetingStartTime);
      container.appendChild(perMeetingEndTime);
    },
    constructDetailCard: function(section) {
      var courseDetail = this.constructCourseTitleOnCard(section);
      var meetingContainers = [];
      for (obj in section['meetings_sorted_time']) {
        var single_meeting = document.createElement('div');
        single_meeting.style.display = "block";
        meetingContainers.push(single_meeting);
      }
      for (meeting in meetingContainers) {
        var perMeeting = document.createElement('p');
        perMeeting.textContent = section['meetings_sorted_time'][meeting]['type'];
        for (day in section['meetings_sorted_time'][meeting]['days']) {
          perMeeting.textContent += " " + section['meetings_sorted_time'][meeting]['days'][day] + " ";
        }
        perMeeting.className = "per_meeting text-small";
        meetingContainers[meeting].appendChild(perMeeting);
        this.constructMeetingDetailsOnCard(meetingContainers[meeting], section['meetings_sorted_time'][meeting]);
        courseDetail.appendChild(meetingContainers[meeting]);
        courseDetail.className = "overhead_container";
      }
      return (courseDetail);
    },
    addOptionsToDifferentSections: function (section) {
      /* compare sections and eliminate the overlaps. Once eliminated, append to the select
      with the overlapping options */
      var option = document.createElement('option');
      option.setAttribute("value", section['id']);
      var sectionText = "Section (" + section['section'] + ") ";
      for(uniqueMeetingIDX in section['unique_meetings']) {
        var uniqueMeeting = section['unique_meetings'][uniqueMeetingIDX];
        sectionText += uniqueMeeting['type'] + " changes to ";
        for (dayidx in uniqueMeeting['days']) {
          sectionText += uniqueMeeting['days'][dayidx] + " ";
        }
        sectionText += "@ " + uniqueMeeting['start_time'] + " in " + uniqueMeeting['location'] + " ";
      }
      var optiontext = document.createTextNode(sectionText);
      option.appendChild(optiontext);
      return (option);
    },
    constructConflictDropDownOnDetailCard: function(section, container) {
      /* construct a whole section and append it to the right column
      container */
      var conflictContainer = document.createElement('div');
      conflictContainer.className = 'padded_content_size_10';
      var conflictSelections = document.createElement('select');
      conflictSelections.className = "taggedForprevious";
      var initialOption = document.createElement('option');
      initialOption.setAttribute("value", section['id']);
      var optionFirst = document.createTextNode("Section: " + section['section']);
      initialOption.appendChild(optionFirst);
      conflictSelections.appendChild(initialOption);
      var filteredAltSections = section['alt_sections'].filter(function(alternateSection) {
        return(alternateSection['section'][0] === section['section'][0]);
      });
      for (altsection in filteredAltSections) {
        var option = this.addOptionsToDifferentSections(filteredAltSections[altsection]);
        conflictSelections.appendChild(option);
      }
      conflictContainer.appendChild(conflictSelections);
      container.appendChild(conflictContainer);
      return (container);
    },
    listenerForChangedClass: function (courseContainer) {
      /* construct a whole section and append it to the right column
      container */
      var previous, current;
      $(".taggedForprevious").click(function() {
        previous = parseInt(this.value);
      }).change(function() {
        var sectionInitial = DCS.schedule.findCourseById(DCS.schedule.added_sections, previous);
        current = parseInt(this.value);
        DCS.schedule.replaceSectionRemote(previous, current);
        var newSection = DCS.schedule.findCourseById(sectionInitial['alt_sections'], current);
        newSection['alt_sections'] = DCS.schedule.onFilterArrayNegate(sectionInitial['alt_sections'], current);
        newSection['alt_sections'].push(sectionInitial);
        DCS.schedule.added_sections.push(newSection);
        var removeIndex = DCS.schedule.added_sections.map(function(item) {
          return item.id;
        }).indexOf(previous);
        removeIndex > -1 && DCS.schedule.added_sections.splice(removeIndex, 1);
        $("[courseID=" + previous + "]").attr("courseID", current);
        /*if(courseContainer.childNodes[0]) {
          courseContainer.removeChild(courseContainer.childNodes[0]);
          DCS.schedule.highlightClass(0, document.getElementById("uniqueFlagger"));
          $("[courseID=" + previous + "]").attr("courseID", current);
        }*/
        var sectionList = DCS.schedule.organizeSectionsByTimeAndDay(DCS.schedule.added_sections);
        var quarterInsertID = document.getElementById('quarterInsert');
        var quarterSpecificID = quarterInsertID.getAttribute('quarterindex');
        quarterSpecificID = parseInt(quarterSpecificID);
        DCS.schedule.populateSchedule(quarterSpecificID, sectionList);
      });
    },
    onMeetingClick: function(e) {
      var section_id;
      if(e.target.className === 'meeting_section') {
        section_id = parseInt(e.target.parentNode.dataset.section_id);
      } else {
        section_id = parseInt(e.target.childNodes[0].dataset.section_id);
      }
      var section = this.findCourseById(DCS.schedule.added_sections, section_id);
      DCS.schedule.highlightClass(section_id, section, document.getElementById("uniqueFlagger"));
      var courseContainer = document.getElementById("coursedetail");
      if(courseContainer.childNodes[0] && courseContainer.childNodes[0].id !== 'uniqueFlagger')
        courseContainer.removeChild(courseContainer.childNodes[0]);
      this.listenerForChangedClass(courseContainer);
    },
    highlightClass: function(courseID, section, container) {
      $('#coursewrapper').empty();
      var courseDetailContainer = this.constructDetailCard(section);
      this.constructConflictDropDownOnDetailCard(section, courseDetailContainer);
      for (var i = 1; i < container.childNodes.length; i++) {
        container.childNodes[i].style.backgroundColor = "";
      }
      if (courseID) {
        var SelectedElement = $("[courseID=" + courseID + "]").get()[0];
        SelectedElement.style.backgroundColor = "#C4F0FF";
        SelectedElement.appendChild(courseDetailContainer);
      }
    },
    chooseMeetingColor: function (meeting) {
      /* choose the color of the meeting container */
      var meetingDiv = document.createElement('div');
      meetingDiv.className = 'meeting';
      if(meeting['type'] === 'LEC') {
        meetingDiv.style.backgroundColor = '#B0EBFF';
        meetingDiv.style.borderColor = '#A1D4E6';
      } else if (meeting['type'] === 'DIS') {
        meetingDiv.style.backgroundColor = '#F5B3CA';
        meetingDiv.style.borderColor = '#CF95A9';
      } else {
        meetingDiv.style.backgroundColor = '#C0FCB1';
        meetingDiv.style.borderColor = '#ABE09D';
      }
      if(meeting['alt_section']) {
        meetingDiv.className += ' alt_section';
      }
      return (meetingDiv);
    },
    addMeetingsToContainer: function(meetings_container, day, sections, row_height) {
      for(var i = 0; i < sections.length; i++) {
        var section = sections[i]['section'];
        var meeting = sections[i]['meeting'];
        var z_index = sections[i]['z_index'];
        var meetingDuration = meeting['end_time_minutes'] - meeting['start_time_minutes'];
        var meetingDiv = this.chooseMeetingColor(meeting);
        var ratioOfDurationToMinutes = (meetingDuration / this.PERIOD_MINUTES);
        meetingDiv.style.height = row_height * ratioOfDurationToMinutes + 'px';
        var num_cols = meeting['conflicts_by_day'][day].length + 1;
        meetingDiv.style.overflow = 'hidden';
        meetingDiv.style.width = 100/num_cols + '%';
        meetingDiv.style.left = (100/num_cols) * i + '%';
        meetingDiv.style.marginTop = row_height * meeting['offset'] + 'px';
        meetingDiv.style.zIndex = z_index;
        var meetingMeta = document.createElement('div');
        meetingMeta.className = 'meeting_metadata';
        meetingMeta.dataset.section_id = section['id'];
        meetingDiv.addEventListener('click', this.onMeetingClick.bind(this));
        meetingDiv.appendChild(meetingMeta);
        var meetingSection = document.createElement('p');
        meetingSection.className = 'meeting_section';
        meetingSection.textContent = section['subject'] + ' ';
        meetingSection.textContent += section['number'] + ' ' + section['section'];
        meetingMeta.appendChild(meetingSection);
        var meetingLocation = document.createElement('p');
        meetingLocation.className = 'meeting_location';
        if(meeting['location'] != 'None') {
          meetingLocation.textContent = meeting['location'];
        }
        meetings_container.appendChild(meetingDiv);
      }
    },
    numericalSort: function(a, b) {
      return a - b;
    },
    populateDesktopSchedule: function(sections_by_time_and_day) {
      var schedule_table = document.getElementById('schedule_table');
      var row_count = schedule_table['rows'].length;
      for(var i = 0; i < row_count; i++) {
        schedule_table.deleteRow(0);
      }
      Object.keys(sections_by_time_and_day).sort(this.numericalSort).forEach(function(time) {
        var sections_by_day = sections_by_time_and_day[time]['sections_by_day'];
        var time_str = sections_by_time_and_day[time]['time_frmt'];
        var row = document.createElement('tr');
        schedule_table.appendChild(row);
        var time_cell = document.createElement('td');
        time_cell.className = 'time_cell';
        if(time % (2*window.PERIOD_MINUTES) == 0) {
          time_cell.textContent = time_str;
        }
        row.appendChild(time_cell);
        row_height = $(time_cell).outerHeight();

        for(var j = 0; j < window.DAYS.length; j++) {
          var day = window.DAYS[j];
          var meeting_cell = document.createElement('td');
          meeting_cell.className = 'meeting_cell';
          var meetings_container = document.createElement('div');
          meetings_container.className = 'meetings_container';
          meeting_cell.appendChild(meetings_container);
          row.appendChild(meeting_cell);
          var local_meetings = sections_by_day[day]['sections'];
          this.addMeetingsToContainer(meetings_container, day, local_meetings, row_height);
        }
      }.bind(this));
    },
    regenerateMobileScheduleBlocks: function (index, sections) {
      var quarterID = '';
      var longName = '';
      switch (index) {
        case 0:
          quarterID = 'SPR';
          longName = 'Spring 2016';
          break;
        case 1:
          quarterID = 'SUM1';
          longName = 'Summer 2016 Pt. 1';
          break;
        case 2:
          quarterID = 'SUM2';
          longName = 'Summer 2016 Pt. 2';
          break;
        case 3:
          quarterID = 'FAL';
          longName = 'Fall 2016';
          break;
        default:
          break;
      }
      var quarterInsertContainer = document.getElementById('quarterInsert');
      $('#quarterInsert').empty();
      if(document.getElementsByClassName('bigBlockForQuarter')[0]) {
        $('.bigBlockForQuarter').empty();
      }
      var initQuarterForDay = document.createTextNode(longName);
      quarterInsertContainer.setAttribute("quarterIndex", index);
      quarterInsertContainer.appendChild(initQuarterForDay);
      var quarter_container = document.createElement('div');
      var mobileContainer = document.getElementById('onMobileShow');
      quarter_container.id = quarterID;
      quarter_container.className = 'bigBlockForQuarter';
      mobileContainer.appendChild(quarter_container);
      DCS.schedule.populateMobileSchedule(quarter_container, sections);
    },
    populateMobileSchedule: function(container, sections_by_time_and_day) {
      for (var p = 0; p < window.DAYS.length; p++) {
        var titleOfDay = document.createElement('p');
        titleOfDay.className = 'dayHeader';
        titleOfDay.textContent = window.DAYS[p];
        var day_table = document.createElement('table');
        day_table.id = p;
        day_table.className ='day_table day_table_on_mobile';
        container.appendChild(day_table);
        var row_count = day_table['rows'].length;
        for(var i = 0; i < row_count; i++) {
          day_table.deleteRow(0);
        }
        Object.keys(sections_by_time_and_day).sort(this.numericalSort).forEach(function(time) {
          var sections_by_day = sections_by_time_and_day[time]['sections_by_day'];
          var time_str = sections_by_time_and_day[time]['time_frmt'];
          var rowDay = document.createElement('tr');
          day_table.appendChild(rowDay);
          var time_cell_for_day = document.createElement('td');
          time_cell_for_day.className = 'time_cell';
          if(time % (2*window.PERIOD_MINUTES) == 0) {
            time_cell_for_day.textContent = time_str;
          }
          rowDay.appendChild(time_cell_for_day);
          row_height_for_day = $(time_cell_for_day).outerHeight();
          var single_meetings_container = document.createElement('div');
          single_meetings_container.className = 'meetings_container';
          var single_meeting_cell = document.createElement('td');
          single_meeting_cell.className = 'meeting_cell';
          single_meeting_cell.appendChild(single_meetings_container);
          rowDay.appendChild(single_meeting_cell);
          var local_meeting_per_day = sections_by_day[window.DAYS[p]]['sections'];
          this.addMeetingsToContainer(single_meetings_container, window.DAYS[p], local_meeting_per_day, row_height_for_day);
        }.bind(this));
        container.appendChild(titleOfDay);
        var meetingCells = day_table.getElementsByClassName('meetings_container');
        var innerHTMLdiv = false;
        for (var z = 0; z < meetingCells.length; z++) {
          if(meetingCells[z].innerHTML !== "") {
            innerHTMLdiv = true;
          }
        }
        if (innerHTMLdiv) {
          container.appendChild(day_table);
        } else {
          day_table.style.display = 'none';
          titleOfDay.textContent += ' no classes this day';
          titleOfDay.style.backgroundColor = 'green';
        }
      }
    },
    populateSchedule: function(index, sections_by_time_and_day) {
      this.populateDesktopSchedule(sections_by_time_and_day);
      this.regenerateMobileScheduleBlocks(index, sections_by_time_and_day);
    },
    setupScheduleForTerm: function(term) {
      var term_code = DCS.common.termCodeFromArr(term);
      var sections = _.find(window.ADDED_COURSES_BY_TERM, function(courses_by_term) {
        return courses_by_term[0] == term_code;
      })[1];

      DCS.schedule.added_sections = sections;
      this.sections_by_time_and_day = this.organizeSectionsByTimeAndDay(sections);
      this.populateSchedule(0, this.sections_by_time_and_day);
      this.handleToggleButtons(this.sections_by_time_and_day);
      this.buildListOfClasses(sections);
      for(var i = 0; i < sections.length; i++) {
        this.storeUniqueMeetingsInAltSections(sections[i]['id'])
      }
    },
    /*  COME HERE  */
    _init: function() {
      this.PERIOD_MINUTES = window.PERIOD_MINUTES;
      this.added_sections = [];
      this.setupScheduleForTerm(window.CURRENT_TERM);
    }
  },
  profile: {
    constructGEprogressMap: function () {
      var cards = document.getElementsByClassName('subject_card');
      for (var i = 0; i < window.GE_PROGRESS.length; i++) {
        var card = Array.prototype.map.call(cards, function(obj, index) {
           if(obj.getAttribute("data-ge") === window.GE_PROGRESS[i][0].replace(/\s/g, '')) {
            ind = index;
            return (obj);
           }
        })[ind];
        if (card && window.GE_PROGRESS[i][1]['courses'].length) {
          var viewBTN = document.createElement('button');
          viewBTN.id = i;
          viewBTN.addEventListener("click", function() {
            DCS.profile.loadSpecificClasses(this, window.GE_PROGRESS[this.getAttribute('id')][1]['courses']);
          }, false);
          var btnText = document.createElement('p');
          btnText.textContent = 'Details';
          viewBTN.appendChild(btnText);
          viewBTN.className = 'viewbtn';
          card.childNodes[1].appendChild(viewBTN);
        }
      }
    },
    loadSpecificClasses: function (e, domcourse) {
      var currentDOMs = document.getElementsByClassName('rightSideDrawer');
      if(!currentDOMs.length) {
        this.createContainerToParent(e, domcourse);
      } else {
        if(currentDOMs[0].id !== e.id) {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
          this.createContainerToParent(e, domcourse);
        }
        else {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
        }
      }
    },
    createContainerToParent: function (e, domcourse) {
      var drawer = document.createElement('div');
      var parent = e.parentNode.parentNode;
      drawer.className = 'rightSideDrawer';
      drawer.id = e.id;
      for (var i = 0; i < domcourse.length; i++) {
        var courseObj = this.appendCourseToParent(domcourse[i]);
        drawer.appendChild(courseObj);
      }
      parent.appendChild(drawer);
    },
    appendCourseToParent: function (courseObj) {
      var courseContainer = document.createElement('div');
      courseContainer.className = 'course_container dropdownDivider';
      var courseText;

      if(courseObj['url']) {
        courseText = document.createElement('a');
        courseText.href = courseObj['url'];
      } else {
        courseText = document.createElement('p');
      }
      courseText.textContent = courseObj['description'];
      courseText.className = 'text-medium linkCourse';
      courseContainer.appendChild(courseText);
      return (courseContainer);
    },
    getData: function () {
      var totalTopicalBreathUnits = 0;
      var p = 0;
      for (key in window.MAJOR_PROGRESS){
        var major = window.USER_META['majors'].filter(function(major_option) {
          return major_option['id'] == key;
        })[0];

          this.buildProgressCard(window.MAJOR_PROGRESS[key]['total_units'], window.MAJOR_PROGRESS[key]['completed_units'], p++, major['name'], parseInt(window.MAJOR_PROGRESS[key]['completion']*100), '', true, false);
      }
      for (var i = 0; i < window.GE_PROGRESS.length; i++) {
          var name = window.GE_PROGRESS[i][0];
          var url = DCS.common.searchUrlForText(name);
          url = url + '&ud=0';
          console.log(name);
          if(name === 'Arts & Humanities' || name === 'Science & Engineering' || name === 'Social Sciences') {
            totalTopicalBreathUnits += window.GE_PROGRESS[i][1]['units'];
            this.buildProgressCard(window.GE_PROGRESS[i][1]['min'], window.GE_PROGRESS[i][1]['units'], i+p, name, parseInt(window.GE_PROGRESS[i][1]['completion']*100), url, false, true);
          } else {
            this.buildProgressCard(window.GE_PROGRESS[i][1]['min'], window.GE_PROGRESS[i][1]['units'], i+p, name, parseInt(window.GE_PROGRESS[i][1]['completion']*100), url, false, false);
          }
      }
      var totalUnitsTopicalDOM = document.getElementById('addTotalbreathUnits');
      totalUnitsTopicalDOM.textContent += " (" + totalTopicalBreathUnits + "/52) ";
    },
    buildProgressCard: function(units_min, units_completed, id, name, completion, url, majorBool, topBool) {
      var options = {
          //Boolean - Whether we should show a stroke on each segment
          segmentShowStroke : true,

          //String - The colour of each segment stroke
          segmentStrokeColor : "#fff",

          //Number - The width of each segment stroke
          segmentStrokeWidth : 2,

          //Number - The percentage of the chart that we cut out of the middle
          percentageInnerCutout : 50, // This is 0 for Pie charts

          //Number - Amount of animation steps
          animationSteps : 100,

          //String - Animation easing effect
          animationEasing : "easeOutBounce",

          //Boolean - Whether we animate the rotation of the Doughnut
          animateRotate : false,

          //Boolean - Whether we animate scaling the Doughnut from the centre
          animateScale : false,

          //String - A legend template
          legendTemplate : "<ul class=\"<%=name.toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].value){%><%=segments[i].value segments[i].label%><%}%></li><%}%></ul>"

      }
      var data = [
          {
              value: units_completed,
              color:"#389897",
              highlight: "#469393",
              label: "Units finished"
          }
      ];
      if (units_min-units_completed > 0) {
          data.push({
              value: units_min-units_completed,
              color: "#7dd2d0",
              highlight: "#A4DFDE",
              label: "Units left"
          });
      }
      var name_style = '';
      if(name === "American Cultures, Governance & History") {
        name_style = 'font-size: 12px; width: 150px; margin: 0 auto';
      }
      var nameNoSpace = name.replace(/\s/g, '');
      var card_html =  "<div class = 'subject_card' data-ge="+ nameNoSpace +"><canvas id = "+ id + "></canvas>";
      card_html += "<div class = 'data_section'>";
      if(url || url !== '') {
        card_html += '<a href="' + url + '">';
      }
      card_html += "<p class = 'header-medium' style='" + name_style + "'>"+ name +"</p>";
      if(url) {
        card_html += "</a>";
      }
      if(units_min != 0) {
        if(completion == 100) {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #3FBF41'>You are "+ completion +"% done</p>";
        } else {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #CC2543'>You are "+ completion +"% done</p>";
        }
      }
      else {
        card_html += "<p class = 'text-medium'>Major not yet supported. Stay tuned!</p>";
      }
      card_html += "</div></div>";
      if(majorBool) {
        $("#major_row").append(card_html);
      } else {
        if(topBool) {
          $("#topical_breath_row").append(card_html);
        } else {
          $("#ext_ge_row").append(card_html);
        }
      }
      switch (name) {
        case 'Arts & Humanities': {
          $('#ah').append('<p>'+ units_completed +' units </p>');
          break;
        }
        case 'Science & Engineering': {
          $('#se').append('<p>'+ units_completed +' units </p>');
          break;
        }
        case 'Social Sciences': {
          $('#ss').append('<p>'+ units_completed +' units </p>');
          break;
        }
        default: {
          break;
        }

      }

      var ctx = $("#" + String(id)).get(0).getContext("2d");
      var myDoughnutChart = new Chart(ctx).Doughnut(data,options);
    },
    _init: function() {
      this.getData();
      this.constructGEprogressMap();
    }
  },
  transcript_upload: {
    _init: function() {
    }
  },
  index: {
    _init: function() {
    }
  },
  login: {
    _init: function() {
    }
  },
  start: function() {
    var update_btns = document.getElementsByClassName('dropdownunique');
    for(var i = 0; i < update_btns.length; i++) {
      update_btns[i].addEventListener('click', this.common.updatedDelCourses.bind(this));
    }
    var active_page = document.body.dataset.page;
    if(active_page in this) {
      this.common.headerDropdown();
      this[active_page]._init();
    }
  }
};
DCS.start();