import "../../../../../node_modules/babel-polyfill/dist/polyfill";

export var common = {
	API: {
      addQuestion: '/api/add_question',
      addAnswer: '/api/add_answer',
      delQuestion: '/api/del_question',
      delAnswer: '/api/del_answer',
      upvote: '/api/qa_upvote'
    },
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
      var params_plus_preserved = $.param(params).replace(new RegExp('%2B', 'g'), '+');
      window.location = current_url + '?' + params_plus_preserved;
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
}
