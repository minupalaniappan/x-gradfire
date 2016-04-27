var DCS = {
  common: {
    loadSassVariables: function() {
      if(this.sassVariables) {
        return;
      }
      var callback = function(resp) {
        this.sassVariables = JSON.parse(resp);
      };
      this.getWithCallback('/static/style/variables.json', callback.bind(this));
    },
    getWithCallback: function(endpoint, callback) {
      var xhr = this.requestWithCallback(callback);
      xhr.open('GET', endpoint);
      xhr.send();
    },
    GE_CATEGORY_ORDER: ['Topical Breadth', 'Core Literacies'],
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
      $('#calendar_dropdown > a').click(function(e) {
          // Only show dropdown at size > medium
          if(DCS.common.sassVariables
            && document.documentElement.clientWidth > parseInt(DCS.common.sassVariables['medium-width'])) {
            e.stopPropagation();
            $( "#schedule_container" ).toggle();
            return false;
          }
      });
      $(document).click(function(e) {
          if(!$(e.target).parents('#schedule_container').length) {
            $('#schedule_container').fadeOut();
          }
      });
    },
    addCourse: function(course_id, callback) {
      endpoint = '/api/add_course';

      var form_data = new FormData();
      form_data.append('course_id', course_id);
      this.postFormData(endpoint, form_data, callback);
    },
    delCourse: function(course_id, callback) {
      endpoint = '/api/del_course';

      var form_data = new FormData();
      form_data.append('course_id', course_id);
      this.postFormData(endpoint, form_data, callback);
    },
    requestWithCallback: function(callback) {
      var xhr = new XMLHttpRequest();
      xhr.onreadystatechange = function() {
        if (xhr.readyState == XMLHttpRequest.DONE) {
          if(xhr.status != 200) {
            console.log(xhr.response);
            return;
          }
          if(callback)
            callback(xhr.response);
        }
      };
      return xhr;
    },
    postFormData: function(endpoint, form_data, callback) {
      var xhr = this.requestWithCallback(callback);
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
    var chartOptions =  {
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
      var myDoughnutChart = new Chart(ctx).Doughnut(data,chartOptions);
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
      var sectionCardItem = section_template.getElementsByTagName('div')[0].cloneNode(true);
      sectionCardItem.getElementsByClassName('section_code')[0].innerText = section['section'] + " (" + section['available_seats'] + ' open seats)';
      sectionCardItem.getElementsByClassName('section_code')[0].className = 'text-large paddingBottom';
      var meetings_list = sectionCardItem.getElementsByClassName('section_meetings')[0];
      for(var m_idx = 0; m_idx < section['meetings'].length; m_idx++) {
        var meeting = section['meetings'][m_idx];
        var meeting_item = document.createElement('div');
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
      var sectionContainer = document.getElementById('course_section_container');
      $(".threectable").empty();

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
        var columnContainer = document.getElementsByClassName('threectable')[0];
        //columnContainer.className = 'threectable';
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
        var columnContainer = document.getElementsByClassName('threectable')[0];
        //columnContainer.className = 'threectable';
        for (var i = 0; i < filteredList['obj'].length; i++) {
          this.addMeetingToDOM(columnContainer, filteredList['obj'][i], 'hey');
        }
      }
      document.getElementById('resetButton').style.display = '';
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
      daysOfWeek.textContent = cOfMeet['days'].join(', ') + " @ " + cOfMeet['location'];
      totalMeetings.textContent =  meeting['crn'].length + ' ' + meetingFormatted + (meeting['crn'].length > 1 ? 's' : '');
      meetingBlock.className = 'lecturechild';
      instructor.className = 'text-medium';
      timeSpan.className = 'text-large';
      daysOfWeek.className = 'text-small';
      totalMeetings.className = 'text-small';
      totalMeetings.id = 'blockLeft';
      meetingBlock.appendChild(timeSpan);
      meetingBlock.appendChild(instructor);
      meetingBlock.appendChild(daysOfWeek);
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
      if(document.getElementsByClassName('threectable')[0]) {
        $('.threectable').remove();
      }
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
      } else {
        for (var i = 0; i < meetings[0]['obj'].length; i++) {
          this.addMeetingToDOM(columnContainer, meetings[0]['obj'][i], meetings[1]['obj'][i]['type']);
        }
        sectionContainer.appendChild(columnContainer);
      }
    },
    loadSectionsDriver: function () {
      var meetings = this.buildSortedMeetingList();
      this.initializeMeetings(meetings);
      document.getElementById('resetButton').style.display = 'none';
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
                bigLetter.className = 'gradeLetter';
                gradeStats.className = 'gradeDataText';
                bigLetter.textContent = letters[i];
                gradeStats.textContent = counts[i] + " students (" + percentages[i].toFixed(0) + "%) ";
                if(letters[i] === window.COURSE['grades'][grade_spread]['avg_letter_grade']) {
                  gradeBlock.className += ' avgGrade';
                }
                gradeBlock.appendChild(bigLetter);
                gradeBlock.appendChild(gradeStats);
                appendGradesHere.appendChild(gradeBlock);
              }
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
        return [date.getMonth() + 1, date.getDate(), date.getFullYear().toString().slice(2)].join('/');
      });

      var enrollment_counts = enrollment_samples.map(function(enrollment) {
        if(enrollment['enrolled_seats'] > 0)
          return enrollment['enrolled_seats'];
      });
      var waitlist_samples = enrollment_samples.map(function(enrollment) {
        var wl = enrollment['waitlist_length'];
        if(wl > 0) {
          return enrollment['waitlist_length'] + enrollment['enrolled_seats'];
        }
      });
      var waitlistHasNonzeroSamples = (waitlist_samples.filter(function(_) { return _ > 0; }).length > 0);

      var peak_enrollment = Math.max.apply(null, enrollment_counts);
      if(peak_enrollment < window.COURSE['total_max_enrollment']) {
        peak_enrollment = window.COURSE['total_max_enrollment'];
      }

      var dataSet = [['Day', 'Seats', 'Max']];
      if(waitlistHasNonzeroSamples) { // Only show waitlist if it exists
        dataSet[0].push('Waitlist');
      }
      for (var i = 0; i < times_formatted.length; i++) {
        var sample = [times_formatted[i], enrollment_counts[i], window.COURSE['total_max_enrollment']];
        if(waitlistHasNonzeroSamples) {
          sample.push(waitlist_samples[i]);
        }
        dataSet.push(sample);
      }

      google.charts.load('current', {'packages':['corechart', 'line']});
      google.charts.setOnLoadCallback(drawChart);
      function drawChart() {
        var data = google.visualization.arrayToDataTable(dataSet);
        var options = {
          hAxis: {title: 'Day',  textStyle: {
              color: '#333',
              fontSize: 10
            }
          },
          vAxis: {minValue: 0}
        };


        var chart = new google.charts.Line(document.getElementById('chart_div'));
        chart.draw(data, options);
        $(window).resize(function(){
          var container = document.getElementById("chart_div").firstChild;
          container.style.width = "100%";
          chart.draw(data, options);
        });
      }
    },
    patch_css: function() {
      $( "#course_sections .sec_ctr:nth-last-child(1)" ).css('border-bottom', 'none');
      if(!(window.COURSE['sections'].length%2)) {
        $( "#course_sections .sec_ctr:nth-last-child(2)" ).css('border-bottom', 'none');
      }
    },
    _init: function() {
      this.sectionPath = [];
      this.loadSectionsDriver();
      this.loadCourseProgression();
      this.ENROLLMENT_NUM_TICKS = 10;
      this.setupEnrollment();
      this.initialpopulateTeacher();
      var resetButton = document.getElementById('resetButton');
      resetButton.addEventListener("click", function() {
        DCS.course.loadSectionsDriver();
      }, false);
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

      var sortSelect = document.getElementById('sortSelect');
      sortSelect.addEventListener('change', function(e) {
        var attr = sortSelect.value;
        DCS.common.refreshWithNewParam('sort', attr);
      });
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
    /*sectionHasMeeting: function(section, alt_meeting) {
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
        if(courseContainer.childNodes[0]) {
          courseContainer.removeChild(courseContainer.childNodes[0]);
          DCS.schedule.highlightClass(0, document.getElementById("uniqueFlagger"));
          $("[courseID=" + previous + "]").attr("courseID", current);
        }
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
    },*/
    setupScheduleForTerm: function(term) {
      var term_code = DCS.common.termCodeFromArr(term);
      var sections = _.find(window.ADDED_COURSES_BY_TERM, function(courses_by_term) {
        return courses_by_term[0] == term_code;
      })[1];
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
      for (dayGroup in newMeetingsList) {
        var tempObj = newMeetingsList[dayGroup];
        newMeetingsList[dayGroup] = [];
        newMeetingsList[dayGroup].push(tempObj);
      }
      for (dayGroup in newMeetingsList) {
        if(dayGroup.length > 1) {
          for (var p = 0; p < newMeetingsList[dayGroup].length; p++) {
            for (var z = 0; z < newMeetingsList[dayGroup][p]['days'].length; z++) {
              if(!newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]]) {
                newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]] = [];
              }
              newMeetingsList[newMeetingsList[dayGroup][p]['days'][z]].push(newMeetingsList[dayGroup][p]);
            }
          }
        }
      }
      for (dayGroup in newMeetingsList) {
        newMeetingsList[dayGroup] = _.sortBy(newMeetingsList[dayGroup], function(item){
          return newMeetingsList[dayGroup]['start_time_minutes'];
        });
        newMeetingsList[dayGroup].reverse();
      }
      return (newMeetingsList);
      //this.sections_by_time_and_day = this.organizeSectionsByTimeAndDay(sections);
      //this.populateSchedule(0, this.sections_by_time_and_day);
      //this.handleToggleButtons(this.sections_by_time_and_day);
      //this.buildListOfClasses(sections);
      //for(var i = 0; i < sections.length; i++) {
        //this.storeUniqueMeetingsInAltSections(sections[i]['id'])
      //}
    },
    fetchCourseName: function(obj) {
      for (var i = 0; i <DCS.schedule.added_sections.length; i++) {
        for (var p = 0; p < DCS.schedule.added_sections[i]['meetings'].length; p++) {
          var objToCompare = DCS.schedule.added_sections[i]['meetings'][p];
          if(obj['location'] === objToCompare['location'] &&
             obj['start_time'] === objToCompare['start_time'] &&
             obj['end_time'] === objToCompare['end_time'] &&
             obj['type'] === objToCompare['type']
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
      var calendarSorted = Object.keys(calendar).sort(function(day, otherDay) {
        return dayOrder[day] - dayOrder[otherDay];
      });
      calendarSorted.forEach(function(dayChar) {
        if(dayChar.length == 1) {
          DCS.schedule.appendEvents(dayChar, calendar[dayChar]);
        }
      });
    },
    appendEvents(day, calendarItem) {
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
        var course = DCS.schedule.fetchCourseName(calendarItem[i]);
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
      this.sortAndAppendCalendar(calendarList);
    }
  },
  profile: {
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
    addProgressCategory: function(cat, areas) {
      var categoryRow = this.addProgressCategoryRow(cat, areas);
      var areaContainer = categoryRow.getElementsByClassName('category_areas')[0];
      areas.forEach(function(area) {
        var name = area[0];
        var url = DCS.common.searchUrlForText(name);

        var areaDetail = area[1];
        areaDetail['completion'] = parseInt(areaDetail['completion']*100);
        areaDetail['name'] = name;
        url = url + '&ud=0';
        this.buildProgressCard(areaDetail, url, areaContainer);
      }, this);
    },
    categoryUnitRequirement: function(cat, areas) {
      areas = _.filter(areas, function(area) { return area[0] != 'Domestic Diversity'; }); // prevent double counting; todo standardize
      var areaMinimums = _.map(areas, function(a) { return a[1]['min']; });
      var areaMinimumTotal = _.reduce(areaMinimums, function(a, b) { return a + b }, 0);
      var catMinimum = window.CATEGORY_MINIMUMS[cat];
      if(areaMinimumTotal < catMinimum) {
        var areaUnits = _.map(areas, function(a) { return a[1]['units']; });
        var areaUnitTotal = _.reduce(areaUnits, function(a, b) { return a + b }, 0);
        if(areaUnitTotal >= catMinimum) {
          areaUnitTotal = catMinimum;
        }
        return ', ' + areaUnitTotal + ' / ' + catMinimum + ' units';
      }
      return '';
    },
    addProgressCategoryRow: function(cat, areas) {
      var catTitle = document.createElement('p');
      var catUnitRequirement = this.categoryUnitRequirement(cat, areas);
      var numCompletedAreas = _.filter(areas, function(area) { return area[1]['completion'] >= 1; }).length ;
      catTitle.className = 'category_title';
      catTitle.innerText = cat + ': ' + numCompletedAreas + ' / ' + areas.length + ' areas' + catUnitRequirement;

      var catRow = document.createElement('div');
      catRow.className = 'category_row area_container';
      catRow.appendChild(catTitle);

      var catAreas = document.createElement('div');
      catAreas.className = 'category_areas';
      catAreas.id = cat.toLowerCase().split(' ').join('_');
      catRow.appendChild(catAreas);

      document.getElementById('progress_card').appendChild(catRow);
      return catRow;
    },
    showMajorProgress: function () {
      var categoryRow = document.getElementById('major_row');
      for (key in window.MAJOR_PROGRESS){
        var major = window.USER_META['majors'].filter(function(major_option) {
          return major_option['id'] == key;
        })[0];
        var majorProgress = window.MAJOR_PROGRESS[key];
        majorProgress['name'] = major['name'];
        majorProgress['completion'] = parseInt(majorProgress['completion'] * 100);
        this.buildProgressCard(majorProgress, '', categoryRow);
      }
    },
    showGeProgress: function() {
      var geAreasByCat = _.groupBy(window.GE_PROGRESS, function(area) {
        return area[1]['category'];
      });
      var sortedGeAreasByCat = _.sortBy(_.pairs(geAreasByCat), function(areasByCat){
        return DCS.common.GE_CATEGORY_ORDER.indexOf(areasByCat[0]);
      });

      sortedGeAreasByCat.forEach(function(areasByCat) {
        var cat = areasByCat[0];
        var areas = areasByCat[1];
        this.addProgressCategory(cat, areas);
      }, this);
    },
    addDetailToProgressCard: function(areaName, progressCard) {
      var viewBtn = document.createElement('button');
      var areaDetail = _.find(window.GE_PROGRESS, function(area) { return area[0] == areaName; });
      if(!areaDetail) {
        return;
      }
      var courses = areaDetail[1]['courses'];
      if(courses.length == 0) {
        return;
      }
      viewBtn.addEventListener("click", function() {
        DCS.profile.loadSpecificClasses(this, courses);
      }, false);
      var btnText = document.createElement('p');
      btnText.textContent = 'Details';
      viewBtn.appendChild(btnText);
      viewBtn.className = 'viewBtn';
      progressCard.appendChild(viewBtn);
    },
    buildProgressCard: function(area, url, areaContainer) {
      var chartOptions = {
          segmentShowStroke : true,
          segmentStrokeColor : "#fff",
          segmentStrokeWidth : 2,
          percentageInnerCutout : 50, // This is 0 for Pie charts
          animationSteps : 100,
          animationEasing : "easeOutBounce",
          animateRotate : false,
          responsive: true,
          legendTemplate : "<ul class=\"<%=area['name'].toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].value){%><%=segments[i].value segments[i].label%><%}%></li><%}%></ul>"
      }
      var data = [
          {
              value: area['units'],
              color:"#389897",
              highlight: "#469393",
              label: "Units finished"
          }
      ];
      var unitsLeft = area['min'] - area['units'];
      if (unitsLeft > 0) {
          data.push({
              value: unitsLeft,
              color: "#7dd2d0",
              highlight: "#A4DFDE",
              label: "Units left"
          });
      }

      var id = area['name'].replace(/[^A-Za-z]/g, '');
      var area_card = document.createElement('div');
      area_card.className = 'area_card';

      var card_html =  "<canvas id = "+ id + "></canvas>";
      card_html += "<div class = 'data_section'>";
      if(url || url !== '') {
        card_html += '<a href="' + url + '">';
      }
      card_html += "<p class = 'subjectCardTitle'>"+ area['name'] +"</p>";
      if(url) {
        card_html += "</a>";
      }
      if(area['min'] != 0) {
        if(area['completion'] == 100) {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #3FBF41'>You are "+ area['completion'] +"% done</p>";
        } else {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #CC2543'>You are "+ area['completion'] +"% done</p>";
        }
      }
      else {
        card_html += "<p class = 'text-medium'>Major not yet supported. Stay tuned!</p>";
      }
      card_html += "</div>";
      area_card.innerHTML = card_html;
      this.addDetailToProgressCard(area['name'], area_card.getElementsByClassName('data_section')[0]);
      $(areaContainer).append(area_card);

      var ctx = $("#" + id).get(0).getContext("2d");
      var myDoughnutChart = new Chart(ctx).Doughnut(data,chartOptions);
    },
    _init: function() {
      this.showMajorProgress();
      this.showGeProgress();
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
    DCS.common.loadSassVariables();
  }
};
DCS.start();