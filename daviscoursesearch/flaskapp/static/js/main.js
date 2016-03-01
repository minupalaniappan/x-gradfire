var DCS = {
  common: {
    TERM_SESSION_BY_MONTH: {
      1: 'Winter',
      3: 'Spring',
      10: 'Fall'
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
        var spanTagID = arrayOfWrapperBlocks[i].querySelector(".inner-wrapper-block");
        spanTagID = spanTagID.querySelector("#dropdownchange").getAttribute("data-courseid");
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
      var arrayOfSections = document.getElementsByClassName('update_added_courses del_course_btn text-medium');
      for (var i = 0; i < arrayOfSections.length; i++) {
        if(this.getAttribute("data-courseid") == arrayOfSections[i].getAttribute("data-courseid")) {
          var delBTN = document.getElementsByClassName('update_added_courses del_course_btn text-medium')[i]
          DCS.common.delCourse(delBTN.getAttribute("data-courseid"), DCS.course.handleDelCourse.bind(delBTN));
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
            var removeIndex = DCS.schedule.added_sections.map(function(item) { return item.id; })
            removeIndex = removeIndex.indexOf(previous);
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
    Progression: function(field, trueComplete, percentage, 
    percentageBefore, completed, min, unitsStart, unitsGained) {
      this.field = field; 
      this.trueCompletion = trueComplete; 
      this.percentage = percentage;
      this.percentageBefore = percentageBefore; 
      this.completed = completed; 
      this.min = min; 
      this.unitsStart = unitsStart; 
      this.unitsGained = unitsGained; 
    }, 
    calculateCourseProgression: function() {
        var impactedAreas = window.COURSE['impacted_areas'];
        var yourCurrentCompletionPerArea = window.STUDENT_COMPLETION;
        var selectedAreas = [];
        var resultData = [];
        for (area in impactedAreas) {
            if(yourCurrentCompletionPerArea.hasOwnProperty(area)) {
                selectedAreas.push({'field': area, 'data': yourCurrentCompletionPerArea[area]});
            }
        }
        for (var i = 0; i < selectedAreas.length; i++) {
            var field = selectedAreas[i]['field']; 
            var unitsMin = selectedAreas[i]['data']['min']; 
            var unitsBegin = selectedAreas[i]['data']['units']; 
            var unitsGained = impactedAreas[selectedAreas[i]['field']] - selectedAreas[i]['data']['units'];
            if(selectedAreas[i]['data']['units'] >= selectedAreas[i]['data']['min']) { 
                resultData.push(new this.Progression(field, true, 1.0, 1.0, true, unitsMin, unitsBegin, unitsGained));
            } else {
                var ratioOfCompleted = (selectedAreas[i]['data']['units']/selectedAreas[i]['data']['min']);
                ratioOfCompleted = ratioOfCompleted.toPrecision(2); 
                if(impactedAreas[selectedAreas[i]['field']] > selectedAreas[i]['data']['min']) {
                  resultData.push(new this.Progression(field, true, 1.0, ratioOfCompleted, true, unitsMin, unitsBegin, unitsGained));
                } else {
                  var ratioOfCompletedAfter = (impactedAreas[selectedAreas[i]['field']]/selectedAreas[i]['data']['min']);
                  ratioOfCompletedAfter = ratioOfCompletedAfter.toPrecision(2); 
                  resultData.push(new this.Progression(field, true, ratioOfCompletedAfter, ratioOfCompleted, true, unitsMin, unitsBegin, unitsGained));
                }
            }
        }
        return (resultData);
    },
    loadCourseProgression: function () {
        var resultData = this.calculateCourseProgression();
        var parentcontainer = document.getElementById('progression_graphs');
        for (var i = 0; i < resultData.length; i++) {
            var fullprogresscontainer = document.createElement('div');
            var progresswrapper = document.createElement('div');
            progresswrapper.className = 'wrapfloat'
            var progressText = document.createElement('p');
            var percent = document.createElement('p');
            percent.className = 'text-small';
            fullprogresscontainer.className = 'singulargraph';
            progressText.className = 'text-medium';
            fullprogresscontainer.appendChild(progressText);
            if(resultData[i]['completed'] && resultData[i]['trueCompletion']) {
                progressText.textContent = resultData[i]['field'] + " (already completed) ";
                var fullprogressbar = document.createElement('div');
                fullprogressbar.className = 'completedBar defaultProgression';
                percent.textContent = resultData[i]['percentage'] * 100 + "%"; 
                percent.textContent += " (" + resultData[i]['unitsStart'] +" units)";
                fullprogressbar.appendChild(percent);
                progresswrapper.appendChild(fullprogressbar);
                fullprogresscontainer.appendChild(progresswrapper);
                parentcontainer.appendChild(fullprogresscontainer);
            } else if (resultData[i]['completed'] && !resultData[i]['trueCompletion']) {
                progressText.textContent = resultData[i]['field'] + " (completed after this class) ";
                var fullprogressbar = document.createElement('div');
                var remainingProgressBar = document.createElement('div');
                var percentAdded = document.createElement('p');
                percentAdded.className = 'text-small';
                fullprogressbar.className = 'completedBar';
                remainingProgressBar.className = 'unitsAddedBar';
                var percentageWidthForProgressBar = 600*resultData[i]['percentageBefore'];
                var differenceOfOnePercentagePBar = 600*(1-resultData[i]['percentageBefore']);  
                fullprogressbar.style.width = String(percentageWidthForProgressBar) + 'px';  
                remainingProgressBar.style.width = String(differenceOfOnePercentagePBar) + 'px';
                fullprogressbar.className = 'borderRadiusLeftSide'; 
                remainingProgressBar.className = 'borderRadiusRightSide'; 
                percent.textContent = resultData[i]['percentageBefore']*100 + "%" 
                percent.textContent += " (" + resultData[i]['unitsStart'] +" units)";
                percentAdded.textContent = "+" + (1 - resultData[i]['percentageBefore']).toPrecision(2)*100;
                var diffUnits = (resultData[i]['unitsGained'] + resultData[i]['unitsStart']);  
                diffUnits -= resultData[i]['min']; 
                percentAdded.textContent += "%" + " (" + String(diffUnits) + " units) ";
                fullprogressbar.appendChild(percent);
                remainingProgressBar.appendChild(percentAdded);
                progresswrapper.appendChild(fullprogressbar);
                progresswrapper.appendChild(remainingProgressBar);
                fullprogresscontainer.appendChild(progresswrapper);
                parentcontainer.appendChild(fullprogresscontainer);
            } else {
                progressText.textContent = resultData[i]['field'] + " (not completed after this class) ";
                var fullprogressbar = document.createElement('div');
                fullprogressbar.style.borderTopLeftRadius = '20px';
                fullprogressbar.style.borderBottomLeftRadius = '20px';
                fullprogressbar.className = 'borderRadiusLeftSide'
                var totalProgressBar = document.createElement('div');
                totalprogressbar.className = 'borderRadiusRightSide'; 
                var remainingProgressBar = document.createElement('div');
                var percentAdded = document.createElement('p');
                percentAdded.className = 'text-small';
                var percentLeft = document.createElement('p');
                percentLeft.className = 'text-small';
                fullprogressbar.className = 'completedBar';
                remainingProgressBar.className = 'unitsAddedBar';
                totalProgressBar.className = 'unitsMin';
                var percentageBefore = 600 * resultData[i]['percentageBefore']; 
                var percentageRemaining = 600 * (1-resultData[i]['percentageBefore']); 
                var beforeAndRemaining = 600*(1-(resultData[i]['percentageBefore']+resultData[i]['percentage'])); 
                fullprogressbar.style.width = String(percentageBefore) + 'px';
                remainingProgressBar.style.width = String(percentageRemaining) + 'px';
                totalProgressBar.style.width = String(beforeAndRemaining) + 'px';
                percent.textContent = resultData[i]['percentageBefore']*100 + "%" 
                percent.textContent += " (" + resultData[i]['unitsStart'] +" units)" 
                percent.textContent += " More units after this class needed";
                percentAdded.textContent = "+" + (1 - resultData[i]['percentageBefore']).toPrecision(2)*100 
                percentAdded.textContent += "%" + " (" + resultData[i]['unitsGained'] +" units added) ";
                var totalPercentWidth = 1-(resultData[i]['percentageBefore']+resultData[i]['percentage']); 
                percentLeft.textContent =  String(totalPercentWidth*100) + "%";
                fullprogressbar.appendChild(percent);
                remainingProgressBar.appendChild(percentAdded);
                totalProgressBar.appendChild(percentLeft);
                progresswrapper.appendChild(fullprogressbar);
                progresswrapper.appendChild(remainingProgressBar);
                progresswrapper.appendChild(totalProgressBar);
                fullprogresscontainer.appendChild(progresswrapper);
                parentcontainer.appendChild(fullprogresscontainer);
            }
        }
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
    build_section_card: function(section) {
      var sectionTemplate = document.getElementById('section_card_template');
      var sectionCardItem = sectionTemplate.getElementsByTagName('li')[0].cloneNode(true);

      sectionCardItem.getElementsByClassName('section_code')[0].innerText = "Section: " + section['section'];
      sectionCardItem.getElementsByClassName('section_available_seats')[0].innerText = section['available_seats'] + ' open seats';
      sectionCardItem.getElementsByClassName('section_instructor')[0].innerText = "Taught by: " + section['instructor'];

      var meetings_list = sectionCardItem.getElementsByClassName('section_meetings')[0];
      for(var m_idx = 0; m_idx < section['meetings'].length; m_idx++) {
        var meeting = section['meetings'][m_idx];
        var meeting_item = document.createElement('li');
        meeting_item.className = 'text-italic bordernone';
        meeting_item.innerText = meeting['type'] + ' ' + meeting['days'].join('') + ' ' + meeting['start_time'] + ' - ' + meeting['end_time'];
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
      return section_card_item;
    },
    buildLectureListwithProffessor: function () {
      var listOfPossibleLectures = [];
      for(var i = 0; i < window.COURSE['sections'].length; i++) {
        var courseObject =  window.COURSE['sections'][i];
        var lectureObject = {'days': courseObject['meetings'][0]['days'], 'start': courseObject['meetings'][0]['start_time'], 'end': courseObject['meetings'][0]['end_time'], 'teacher': courseObject['instructor']};
        if(!listOfPossibleLectures.length) {
            listOfPossibleLectures.push({'CRNS': [courseObject['crn']], 'lectureInformation': lectureObject, 'available_seats': [courseObject['available_seats']]});
        } else {
            var courseIsInNotInObject = true;
            for(var p = 0; p < listOfPossibleLectures.length; p++) {
                if(JSON.stringify(listOfPossibleLectures[p]['lectureInformation']) === JSON.stringify(lectureObject)) {
                    listOfPossibleLectures[p]['CRNS'].push(courseObject['crn']);
                    listOfPossibleLectures[p]['available_seats'].push(courseObject['available_seats']);
                    courseIsInNotInObject = false;
                    break;
                }
            }
            if (courseIsInNotInObject) {
                listOfPossibleLectures.push({'CRNS': [courseObject['crn']], 'lectureInformation': lectureObject, 'available_seats': [courseObject['available_seats']]});
            }
        }
      }
      return (listOfPossibleLectures);
    },
    fetchDiscussionByCRNs: function (listOfCRNS) {
        var listOfPossibleDiscussions = [];
        for (var i = 0; i < listOfCRNS.length; i++) {
            var section = this.fetchSectionByCRN(listOfCRNS[i]);
            var discussionMeeting = section['meetings'][section['meetings'].length-1];
            var discussionObject = {'days': discussionMeeting['days'], 'start': discussionMeeting['start_time'], 'end': discussionMeeting['end_time']};
            if(!listOfPossibleDiscussions.length) {
                listOfPossibleDiscussions.push({'CRNS': [listOfCRNS[i]], 'discussionInformation': discussionObject, 'available_seats': [section['available_seats']]});
            } else {
                var discussionIsInNotInObject = true;
                for (var p = 0; p < listOfPossibleDiscussions.length; p++) {
                    if(JSON.stringify(listOfPossibleDiscussions[p]['discussionInformation']) === JSON.stringify(discussionObject)) {
                        listOfPossibleDiscussions[p]['CRNS'].push(listOfCRNS[i]);
                        listOfPossibleDiscussions[p]['available_seats'].push(section['available_seats']);
                        discussionIsInNotInObject = false;
                        break;
                    }
                }
                if (discussionIsInNotInObject) {
                    listOfPossibleDiscussions.push({'CRNS': [listOfCRNS[i]], 'discussionInformation': discussionObject, 'available_seats': [section['available_seats']]});
                }
            }
        }
        return (listOfPossibleDiscussions);
    },
    fetchExternalMeetingTypesByCRN: function(listOfCRNS) {
        var listOfPossibleSections = [];
        for (var i = 0; i < listOfCRNS.length; i++) {
            listOfPossibleSections.push(this.fetchSectionByCRN(listOfCRNS[i]));
        }
        return (listOfPossibleSections);
    },
    fetchSectionByCRN: function (crn) {
        var sec  = window.COURSE['sections'].filter(function(section) {
            return section['crn'] == crn;
        })[0];
        return (sec);
    },
    loadLectures: function() {
        var listOfLectures = this.buildLectureListwithProffessor();
        var lectureContainer = document.getElementById('loadlecturewithinstructor');
        var discussionContainer = document.getElementById('loaddiscussion');
        var selectDiscussionText = document.createElement('p');
        selectDiscussionText.textContent = 'Select a lecture';
        selectDiscussionText.id = 'textToClear';
        selectDiscussionText.className = 'text-large'
        discussionContainer.appendChild(selectDiscussionText);
        for (var i = 0; i < listOfLectures.length; i++) {
            var total_seats = 0;
            for (var p = 0; p < listOfLectures[i]['available_seats'].length; p++) {
              total_seats += listOfLectures[i]['available_seats'][p];
            }
            var lectureCard = document.createElement('div');
            var timeOfLecture = document.createElement('p');
            var daysOfLecture = document.createElement('p');
            var teacherOfLecture = document.createElement('p');
            var totalClassesContainingLecture = document.createElement('p');
            timeOfLecture.className = 'text-large';
            daysOfLecture.className = 'text-small inline-text';
            teacherOfLecture.className = 'text-medium inline-text';
            totalClassesContainingLecture.className = 'text-italic';
            timeOfLecture.textContent = 'Lecture @ ' + listOfLectures[i]['lectureInformation']['start'] + " to " +  listOfLectures[i]['lectureInformation']['end'];
            timeOfLecture.setAttribute("start", listOfLectures[i]['lectureInformation']['start']);
            timeOfLecture.setAttribute("end", listOfLectures[i]['lectureInformation']['end']);
            daysOfLecture.textContent = 'on ' + listOfLectures[i]['lectureInformation']['days'];
            daysOfLecture.setAttribute("days", listOfLectures[i]['lectureInformation']['days']);
            teacherOfLecture.textContent = 'Taught by ' + listOfLectures[i]['lectureInformation']['teacher'];
            teacherOfLecture.setAttribute("name", listOfLectures[i]['lectureInformation']['teacher']);
            totalClassesContainingLecture.textContent = listOfLectures[i]['CRNS'].length + " total sections " + total_seats + ' total seats ';
            lectureCard.className = 'lecturechild';
            lectureCard.appendChild(timeOfLecture);
            lectureCard.appendChild(teacherOfLecture);
            lectureCard.appendChild(daysOfLecture);
            lectureCard.appendChild(totalClassesContainingLecture);
            lectureCard.addEventListener("click", this.fetchCRNsOnClick);
            lectureCard.setAttribute("CRNs", listOfLectures[i]['CRNS']);
            lectureContainer.appendChild(lectureCard);
        }
    },
    loadDiscussion: function(CRNs) {
        var listOfDiscussions = this.fetchDiscussionByCRNs(CRNs);
        var DiscussionContainer = document.getElementById('loaddiscussion');
        var sectionContainer = document.getElementById('loadexternalsections');
        var selectSectionText = document.createElement('p');
        if(!document.getElementById('sectionTextToClear')) {
            selectSectionText.className = 'text-large';
            selectSectionText.textContent = 'Select a discussion';
            selectSectionText.id = 'sectionTextToClear';
            sectionContainer.appendChild(selectSectionText);
        }
        $('#loaddiscussion').empty();
        $('#section_list > ul').empty();
        for (var i = 0; i < listOfDiscussions.length; i++) {
            var total_seats = 0;
            for (var p = 0; p < listOfDiscussions[i]['available_seats'].length; p++) {
              total_seats += listOfDiscussions[i]['available_seats'][p];
            }
            var DiscussionCard = document.createElement('div');
            var timeOfDiscussion = document.createElement('p');
            var daysOfDiscussion = document.createElement('p');
            var totalDiscussions = document.createElement('p');
            timeOfDiscussion.className = 'text-large';
            daysOfDiscussion.className = 'text-small';
            totalDiscussions.className = 'text-italic';
            timeOfDiscussion.textContent = 'Discussion @ ' + listOfDiscussions[i]['discussionInformation']['start'] + " to " +  listOfDiscussions[i]['discussionInformation']['end'];
            daysOfDiscussion.textContent = 'on ' + listOfDiscussions[i]['discussionInformation']['days'];
            totalDiscussions.textContent = listOfDiscussions[i]['CRNS'].length + " total sections " + total_seats + ' total seats ';
            DiscussionCard.className = 'lecturechild';
            DiscussionCard.appendChild(timeOfDiscussion);
            DiscussionCard.appendChild(daysOfDiscussion);
            DiscussionCard.appendChild(totalDiscussions);
            DiscussionCard.addEventListener("click", this.fetchAllExternalMeetingsOnClick);
            DiscussionCard.setAttribute("CRNs", listOfDiscussions[i]['CRNS']);
            DiscussionContainer.appendChild(DiscussionCard);
        }
    },
    loadExternalMeetings: function(CRNs) {
      $('#section_list > ul').empty();
      var ExternalContainer = document.getElementById('loadexternalsections');
      var listOfExternals = this.fetchExternalMeetingTypesByCRN(CRNs);
      for (var i = 0; i < listOfExternals.length; i++) {
        $("#section_list > ul").append(this.build_section_card(listOfExternals[i]));
      }
    },
    fetchCRNsOnClick: function (e) {
        $('#textToClear').remove();
        var allLectureChildren = document.getElementsByClassName('lecturechild');
        for (var i = 0; i < allLectureChildren.length; i++) {
            allLectureChildren[i].style.backgroundColor = 'white';
            allLectureChildren[i].style.border = 'none';
            allLectureChildren[i].style.borderBottom = '1px solid #EBEBEB';
        }
        $(this).closest('.lecturechild').css("background-color", "#FAFAFA");
        $(this).closest('.lecturechild').css("border", "1px solid #969696");
        var listOfCRNS;
        var storyline = document.getElementById('storyline');
        var storylinediscussion = document.getElementById('storylineforDiscussion');
        storyline.innerHTML = "";
        storylinediscussion.innerHTML = "";
        if(e.target.className === 'threectable') {
            listOfCRNS = event.target.getAttribute("CRNs");
            storyline.textContent =  "You are taking " + window.COURSE['subject'] + window.COURSE['number'] + " with " + e.target.childNodes[1].getAttribute("name") + " / " + e.target.childNodes[0].textContent;
        } else {
            listOfCRNS = event.target.parentNode.getAttribute("CRNs");
            storyline.textContent =  "You are taking " + window.COURSE['subject'] + window.COURSE['number'] + " with " + e.target.parentNode.childNodes[1].getAttribute("name") + " / " + e.target.parentNode.childNodes[0].textContent;

        }
        if(listOfCRNS) {
          listOfCRNS = listOfCRNS.split(',');
          DCS.course.loadDiscussion(listOfCRNS);
        }
    },
    fetchAllExternalMeetingsOnClick: function (e) {
        $('#sectionTextToClear').remove();
        var discussioncolumn = document.getElementById('loaddiscussion');
        for (var i = 0; i < discussioncolumn.childNodes.length; i++) {
            discussioncolumn.childNodes[i].style.backgroundColor = 'white';
            discussioncolumn.childNodes[i].style.border = 'none';
            discussioncolumn.childNodes[i].style.borderBottom = '1px solid #EBEBEB';
        }
        $(this).closest('.lecturechild').css("background-color", "#FAFAFA");
        $(this).closest('.lecturechild').css("border", "1px solid #969696");
        var listOfCRNS;
        var storylineForDiscussion = document.getElementById('storylineforDiscussion');
        storylineForDiscussion.innerHTML = "";
        if(e.target.className === 'threectable') {
            listOfCRNS = e.target.getAttribute("CRNs");
            storylineForDiscussion.textContent =  " / " + e.target.childNodes[0].textContent;
        } else {
            listOfCRNS = e.target.parentNode.getAttribute("CRNs");
            storylineForDiscussion.textContent =  " / " + e.target.parentNode.childNodes[0].textContent;
        }
        if(listOfCRNS) {
          listOfCRNS = listOfCRNS.split(',');
          DCS.course.loadExternalMeetings(listOfCRNS);
        }
    },
    onInstructorChange: function() {
      $("#section_list li").each(function() {
          $(this).remove();
      });
      var selected_teacher = $( "#section_instructor_select option:selected" ).text();
      for (var i = 0; i < window.COURSE['sections'].length; i++) {
        var section = window.COURSE['sections'][i];
        if(selected_teacher === section['instructor']) {
          $("#section_list > ul").append(this.build_section_card(section));
        }
      }
    },
    wireInitialCardset: function() {
      var update_btns = document.getElementsByClassName('update_added_courses');
      for(var i = 0; i < update_btns.length; i++) {
        update_btns[i].addEventListener('click', this.updateAddedCoursesOnClick.bind(this));
      }
    },
    initialpopulateTeacher: function() {
      var selection_list = [];
      for(var p = 0; p < window.COURSE['grades'].length; p++){
        var instructor = window.COURSE['grades'][p]['instructor'];
        $('#select_teacher_per_term_data').append($("<option></option>").attr("value", instructor).text(instructor));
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
            var term_session = DCS.common.TERM_SESSION_BY_MONTH[quarter_grade['term_month']];
            $('#per_term_data').append($("<option></option>").attr("value", quarter_grade['term_month']).text(term_session + ", " + quarter_grade['term_year']));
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
      $('#grade_spread').empty();
      var instructor = $("select[name='historical_data_seperate']").find('option:selected').text();
      var term = $("select[name='fetch_per_term_data']").find('option:selected');
      if(term === "NO DATA"){
        $('#grade_spread').append("<p>No data, sorry!</p>");
      }
      this.displayGradeChartforSelectedProfessor();
    },
    displayGradeChartforSelectedProfessor: function() {
        $('#display_grade_spread').remove();
        $('.canvas_map').append('<canvas id="display_grade_spread"></canvas>');
        var instructor = $("#select_teacher_per_term_data option:selected").text();
        var term_spec = $("select[name='fetch_per_term_data']").find('option:selected');
        var term_month = parseInt(term_spec.val());
        var year = parseInt(term_spec.text().substring(term_spec.text().length-4, term_spec.text().length));
        var grades_for_instructor = window.COURSE['grades'].filter(function(grades) {
          return (grades['instructor'] === instructor
            && term_month === grades['term_month']
            && year === grades['term_year']);
        })[0];

        var grade_letters = grades_for_instructor['letters'];
        var bar_chart_data = {
          labels : grade_letters,
          datasets : [
            {
              fillColor : "#5AA3E8" ,
              strokeColor : "",
              highlightFill: "#1e7dd7",
              highlightStroke: "",
              data : grades_for_instructor['distributions'],
            },
          ],
          highlightLetterIdx: grades_for_instructor['letters'].indexOf(grades_for_instructor['avg_letter_grade'])
        };
        var ctx = $("#display_grade_spread").get(0).getContext("2d");
        var totalStudents = window.COURSE['total_available_seats'];
        var finalspread = new Chart(ctx).Bar(bar_chart_data, {
          responsive : true,
          scaleLabel: "<%=value%>%",
          barStrokeWidth: 1,
          tooltipTemplate: "<%if (label){%><%=label %> <%}%><%= value + '%' %><%= ' (' + Math.round((value/100)*window.COURSE['total_available_seats']) + ' students)'%>",
        });
        var avg_bar_idx = bar_chart_data['highlightLetterIdx'];
        if(avg_bar_idx in finalspread.datasets[0].bars) {
          finalspread.datasets[0].bars[avg_bar_idx].fillColor = "#86DB5E";
          finalspread.datasets[0].bars[avg_bar_idx].highlightFill = "#5bc12b";
          finalspread.datasets[0].bars[avg_bar_idx].label = "Avg: " + finalspread.datasets[0].bars[avg_bar_idx].label;
          finalspread.update();
        }
    },
    defineEnrollmentChartType: function() {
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
          this.chart.ctx.stroke();
          this.chart.ctx.closePath();
        }
      });
    },
    setupEnrollment: function(canvas, enrollment_samples) {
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

      this.defineEnrollmentChartType();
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
      this.loadCourseProgression();
      this.loadLectures();
      this.wireInitialCardset();
      this.ENROLLMENT_NUM_TICKS = 10;
      var enrollment_samples = window.COURSE['live_enrollment'];

      if(window.COURSE['live_enrollment'].length == 0) {
        if(window.COURSE['historical_enrollment'].length != 0){
          enrollment_samples = window.COURSE['historical_enrollment']['samples'];
        }
      }
      if(enrollment_samples.length) {
        this.setupEnrollment(document.getElementById('enrollment_canvas'), enrollment_samples);
      }
      this.initialpopulateTeacher();
      this.populateTeacher();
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
    sectionHasMeeting: function(section, altMeeting) { //check if the section contains a specific meeting
      for(var idx in section['meetings']) {
        var meeting2 = section['meetings'][idx];
        delete meeting2['conflicts_by_day'];
        delete meeting2['offset'];
        if(JSON.stringify(altMeeting) == JSON.stringify(meeting2)) {
          return true;
        }
      }
      return false;
    },
    uniqueIdentifier: function(sectionID) {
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
        var singleMeeting = document.createElement('div');
        singleMeeting.style.display = "block";
        meetingContainers.push(singleMeeting);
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
        if(courseContainer.childNodes[0]) {
          courseContainer.removeChild(courseContainer.childNodes[0]);
          DCS.schedule.highlightClass(0, document.getElementById("uniqueFlagger"));
          $("[courseID=" + previous + "]").attr("courseID", current);
        }
        var sectionList = DCS.schedule.organizeSectionsByTimeAndDay(DCS.schedule.added_sections);
        DCS.schedule.populateSchedule(sectionList);
      });
    },
    onMeetingClick: function(e) {
      var section = this.findCourseById(DCS.schedule.added_sections, e.target.parentNode.dataset.section_id);
      var sectionID = parseInt(e.target.parentNode.dataset.section_id);
      DCS.schedule.highlightClass(sectionID, document.getElementById("uniqueFlagger"));
      var courseContainer = document.getElementById("coursedetail");
      if(courseContainer.childNodes[0] && courseContainer.childNodes[0].id !== 'uniqueFlagger')
        courseContainer.removeChild(courseContainer.childNodes[0]);
      var courseDetailContainer = this.constructDetailCard(section);
      courseContainer.insertBefore((this.constructConflictDropDownOnDetailCard(section, courseDetailContainer)), courseContainer.childNodes[0]);
      this.listenerForChangedClass(courseContainer); 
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
        meetingMeta.addEventListener('click', this.onMeetingClick.bind(this));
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
    populateSchedule: function(sectionByTimeAndDay) {
      var scheduleTable = document.getElementById('schedule_table');
      var rowCount = scheduleTable['rows'].length;
      for(var i = 0; i < rowCount; i++) {
        scheduleTable.deleteRow(0);
      }
      Object.keys(sectionByTimeAndDay).sort(this.numericalSort).forEach(function(time) {
        var sectionsByDay = sectionByTimeAndDay[time]['sections_by_day'];
        var timeStr = sectionByTimeAndDay[time]['time_frmt'];
        var row = document.createElement('tr');
        scheduleTable.appendChild(row);

        var timeCell = document.createElement('td');
        timeCell.className = 'time_cell';
        if(time % (2*window.PERIOD_MINUTES) == 0)
          timeCell.textContent = timeStr;
        row.appendChild(timeCell);
        rowHeight = $(timeCell).outerHeight();

        for(var j = 0; j < window.DAYS.length; j++) {
          var day = window.DAYS[j];
          var localMeetings = sectionsByDay[day]['sections'];
          var meetingCell = document.createElement('td');
          meetingCell.className = 'meeting_cell';
          var meetingsContainer = document.createElement('div');
          meetingsContainer.className = 'meetings_container';
          meetingCell.appendChild(meetingsContainer);
          row.appendChild(meetingCell);
          this.addMeetingsToContainer(meetingsContainer, day, localMeetings, rowHeight);
        }
      }.bind(this));
    },
    highlightClass: function(courseID, container) {
      for (var i = 1; i < container.childNodes.length; i++) {
        container.childNodes[i].style.backgroundColor = "";
      }
      if (courseID) {
        var selectedElement = $("[courseID=" + courseID + "]").get()[0];
        selectedElement.style.backgroundColor = "#C4F0FF";
      }
    },
    /*  COME HERE  */
    _init: function() {
        this.PERIOD_MINUTES = window.PERIOD_MINUTES;
        this.added_sections = [];
        for(var section_id in window.ADDED_COURSES['sections']) {
          this.added_sections.push(window.ADDED_COURSES['sections'][section_id]);
        }
      if(this.added_sections.length) {
        this.sections_by_time_and_day = this.organizeSectionsByTimeAndDay(this.added_sections);
        this.populateSchedule(this.sections_by_time_and_day);
        this.buildListOfClasses(this.added_sections);
        for(var i = 0; i < this.added_sections.length; i++) {
          this.uniqueIdentifier(this.added_sections[i]['id'])
        }
      }
    }
  },
  profile: {
    fetchCoursesTakenListAndAppendToDOM: function () {
      /* fetch the array of courses taken */ 
      for (var p = 0; p < window.USER_META['majors'].length; p++) {
        var id = window.USER_META['majors'][p]['id'];
        var majorProgress = window.MAJOR_PROGRESS[id]['courses'];
        for (var i = 0; i < majorProgress.length; i++) {
          this.appendCourseToDom(majorProgress[i]);
        } 
      }
    },
    appendCourseToDom: function (courseLiteral) {
      /* grunt method to append each course to
      container */ 
      var courseContainer = document.createElement('div'); 
      courseContainer.className = 'course_container';  
      var courseText = document.createElement('p'); 
      courseText.textContent = courseLiteral;
      courseText.className = 'text-medium'; 
      courseContainer.appendChild(courseText);  
      var course_list = document.getElementById('course_list');
      course_list.appendChild(courseContainer); 
    },
    getData: function () {
      var p = 0;
      for (key in window.MAJOR_PROGRESS){
        var major = window.USER_META['majors'].filter(function(major_option) {
          return major_option['id'] == key;
        })[0];

          this.buildProgressCard(window.MAJOR_PROGRESS[key]['total_units'], window.MAJOR_PROGRESS[key]['completed_units'], p++, major['name'], parseInt(window.MAJOR_PROGRESS[key]['completion']*100));
      }
      for (var i = 0; i < window.GE_PROGRESS.length; i++) {
          var name = window.GE_PROGRESS[i][0];
          this.buildProgressCard(window.GE_PROGRESS[i][1]['min'], window.GE_PROGRESS[i][1]['units'], i+p, name, parseInt(window.GE_PROGRESS[i][1]['completion']*100), DCS.common.searchUrlForText(name));
      }
    },
    buildProgressCard: function(units_min, units_completed, id, name, completion, url) {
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
          animateRotate : true,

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
        name_style = 'font-size: 8px';
      }
      var card_html =  "<div class = 'subject_card'><canvas id = "+ id + "></canvas>";
      card_html += "<div class = 'data_section'>";
      if(url) {
        card_html += '<a href="' + url + '">';
      }
      card_html += "<p class = 'header-medium' style='" + name_style + "'>"+ name +"</p>";
      if(url) {
        card_html += "</a>";
      }
      if(units_min != 0) {
        card_html += "<p class = 'text-medium'>You are "+ completion +"% done</p>";
        if(completion === 100) {
          $('#'+id+'.data_section').append("<p class = 'text-medium complete' style = 'color: #3FBF41'>Completed</p>");
        } else {
          $('#'+id+'.data_section').append("<p class = 'text-medium not_complete' style = 'color: #CC2543'>Not Completed</p>");
        }
      }
      else {
        card_html += "<p class = 'text-medium'>Major not yet supported. Stay tuned!</p>";
      }
      card_html += "</div></div>";
      $("#progress_card").append(card_html);
      var ctx = $("#" + String(id)).get(0).getContext("2d");
      var myDoughnutChart = new Chart(ctx).Doughnut(data,options);
    },
    _init: function() {
      this.getData();
      this.fetchCoursesTakenListAndAppendToDOM(); 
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

    if(typeof Chart != 'undefined') {
          Chart.defaults.global.scaleLabel = "   <%=value%>"; // fixes y-axis label cutoff
    }

    if(active_page in this) {
      this.common.headerDropdown();
      this[active_page]._init();
    }
  }
};
DCS.start();