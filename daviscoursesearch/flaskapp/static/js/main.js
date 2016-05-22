var DCS = {
  //adding major page
  constants: {
    DATA_WAITING_RESPONSE: "awaitingResponse"
  },
  common: {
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
  },
  course: {
    errors: {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
    },
    sectionModalListener: function() {
      options = {
        'animation': true,
        'html': true,
        'placement': 'left',
        'delay': {
          'hide': 100
        }
      }
      $('#sectionModal').popover(options);
      var containerOfDivs = "";
      var outsideWrapper = document.createElement('div');
      var meetings = window.COURSE['sections'];
      outsideWrapper.className = "mHeight";
      for (var i = 0; i < meetings.length; i++) {
        var container = document.createElement('div');
        container.className = 'sectionRow';
        var CRN = document.createElement('p');
        CRN.textContent = meetings[i]['crn'];
        var instructor = document.createElement('p');
        instructor.textContent = meetings[i]['instructor'];
        container.appendChild(CRN);
        container.appendChild(instructor);
        var meetingInformation = document.createElement('div');
        for (var p = 0; p < meetings[i]['meetings_sorted_time'].length; p++) {
          var obj = meetings[i]['meetings_sorted_time'][p];

          var location = document.createElement('p');
          location.textContent = obj['location'];
          var days = obj['days'].toString();
          var details = document.createElement('p');
          details.textContent = obj['type'] + " from " + obj['start_time'] + " to " + obj['end_time'] + " on " + days;


          meetingInformation.appendChild(location);
          meetingInformation.appendChild(details);

          container.appendChild(meetingInformation);
        }

        outsideWrapper.appendChild(container);
      }
      var totalWrapper = document.createElement('div');
      totalWrapper.appendChild(outsideWrapper);
      containerOfDivs += totalWrapper.innerHTML;
      document.getElementById('sectionModal').setAttribute("data-content", containerOfDivs);
    },
    qaBoxWithQuestionId: function(questionId) {
      return Array.prototype.slice.call(document.getElementsByClassName('qabox')).filter(
        function(qaBox) {
          return qaBox.dataset.questionId == questionId;
        })[0];
    },
    qaResponseWithAnswerId: function(answerId) {
      return Array.prototype.slice.call(document.getElementsByClassName('qaResponse')).filter(
        function(qaResp) {
          return qaResp.dataset.answerId == answerId;
        })[0];
    },
    addVote: function(typeVoted, votedId) {
      var form_data = new FormData();
      form_data.append('item_id', votedId);
      form_data.append('type', typeVoted);
      DCS.common.postFormData(DCS.common.API.upvote, form_data);
    },
    addQuestionVote: function(upvoteLink) { // Instead of changing src below, I'd use an
                                  // an <a> tag enclosing the upvote with a background image managed with :active
                                  // instead of managing src and classname in js.
        upvoteLink.addEventListener("click", function() {
          if(this.className.split(' ').indexOf('upvoted') == -1) { // if not upvoted
            DCS.course.addVote('question', $(upvoteLink).closest('.qabox').data("question-id"));
            var votes = upvoteLink.parentNode.getElementsByClassName('votes')[0];
            votes.childNodes[0].innerHTML = parseInt(votes.childNodes[0].innerHTML) + 1;
            this.className += ' upvoted';
          }
        });
    },
    addEndorsementIfNotStudent: function(qaResponse) {
      if(window.USER_META['role'] == 'student') {
        return;
      } // only show endorsement to staff/faculty

      var endorsements = qaResponse.find('.endorsements').get(0);
      endorsements.style.display = 'block';
      if(endorsements.innerText == '') {
        endorsements.childNodes
        var listPrefixEle = document.createElement('span');
        listPrefixEle.innerText = 'Endorsed by ' + window.USER_META['name'];
        endorsements.appendChild(listPrefixEle);
      }
      else {
        var endorserEle = document.createElement('span');
        endorserEle.innerText = ', ' + window.USER_META['name'];
        endorsements.appendChild(endorserEle);
      }
    },
    addResponseVote: function(upvoteLink) {
      upvoteLink.addEventListener("click", function() {
        if(this.className.split(' ').indexOf('upvoted') == -1) {
          var answer = $(upvoteLink).closest('.qaResponse');
          DCS.course.addVote('answer', answer.data("answer-id"));
          DCS.course.addEndorsementIfNotStudent(answer);
          var votes = answer.get(0).getElementsByClassName('votesCount')[0];
          votes.innerHTML = parseInt(votes.innerHTML) + 1;
          this.className += ' upvoted';
        }
      });
    },
    delQuestionCallback: function(questionId) {
      var qaBox = this.qaBoxWithQuestionId(questionId);
      qaBox.remove();
    },
    delAnswerCallback: function(answerId) {
      var qaResponse = this.qaResponseWithAnswerId(answerId);
      qaResponse.remove();
    },
    delQuestion: function(e) {
      var deleteEle = e.target;
      var question_id = $(deleteEle).closest('.qabox').data('question-id');
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      DCS.common.postFormData(DCS.common.API.delQuestion, form_data,
        this.delQuestionCallback.bind(this, question_id));
      var wholeQuestionContainer = document.getElementById('discourseWrapper');
      if(!wholeQuestionContainer.getElementsByClassName('qaBox').length) {
        if (document.getElementsByClassName('chatdialogue')[0]) {
          document.getElementsByClassName('chatdialogue')[0].style.display = "table";
        }
      }
    },
    delAnswer: function(e) {
      var deleteEle = e.target;
      var answer_id = $(deleteEle).closest('.qaResponse').data('answer-id');
      var closestResponseContainer = $(deleteEle).closest('.qabox').get()[0].getElementsByClassName('answerCount')[0];
      var responseBox = $(deleteEle).closest('.qabox').get()[0].getElementsByClassName('defResponseBox')[0];
      var submitBox = $(deleteEle).closest('.qabox').get()[0].getElementsByClassName('submitResponseBox')[0];

      responseBox.style.display = "table-cell";
      submitBox.style.display = "table-cell";

      var totalResponse = parseInt(closestResponseContainer.getElementsByClassName('answerContent')[0].getAttribute("totalResponses"));
      totalResponse -= 1;
      closestResponseContainer.getElementsByTagName("SPAN")[0].textContent = '';
      closestResponseContainer.getElementsByTagName("SPAN")[0].textContent = totalResponse;

      var form_data = new FormData();
      form_data.append('answer_id', answer_id);
      DCS.common.postFormData(DCS.common.API.delAnswer, form_data,
        this.delAnswerCallback.bind(this, answer_id));
    },
    addQuestion: function(e) {
        if (document.getElementsByClassName('chatdialogue')[0]) {
          document.getElementsByClassName('chatdialogue')[0].style.display = "none";
        }
        var inputField = document.getElementById('askQuestion');
        var question = inputField.value;
        console.log(inputField);
        var form_data = new FormData();
        form_data.append('subject', window.COURSE['subject']);
        form_data.append('number', window.COURSE['number']);
        form_data.append('term_year', window.COURSE['term_year']);
        form_data.append('term_month', window.COURSE['term_month']);
        form_data.append('question', question);
        form_data.append('user_id', window.USER_META['id']);
        DCS.common.postFormData(DCS.common.API.addQuestion, form_data,
          this.addQuestionCallback.bind(this, form_data));

    },
    addAnswer: function(e) {
      var addEle = e.target;
      var answ = '';
      var course = DCS.course;
      var form_data = new FormData();
      var question_id = $(e.target).closest('.qabox').data('question-id');
      var closestResponseContainer = $(addEle).closest('.qabox').get()[0].getElementsByClassName('answerCount')[0];
      var responseBox = $(addEle).closest('.qabox').get()[0].getElementsByClassName('defResponseBox')[0];
      var submitBox = $(addEle).closest('.qabox').get()[0].getElementsByClassName('submitResponseBox')[0];
      responseBox.style.display = "none";
      submitBox.style.display = "none";
      var totalResponse = parseInt(closestResponseContainer.getElementsByClassName('answerContent')[0].getAttribute("totalResponses"));
      totalResponse += 1;
      closestResponseContainer.getElementsByClassName('answerContent')[0].setAttribute("totalResponses", totalResponse);
      closestResponseContainer.getElementsByTagName("SPAN")[0].textContent = '';
      closestResponseContainer.getElementsByTagName("SPAN")[0].textContent = totalResponse;
      form_data.append('question_id', question_id);
      var inputFields = e.target.parentElement.parentElement.getElementsByClassName('responseBox');
      for (var i = 0; i < inputFields.length; i++) {
        if (inputFields[i].value) {
          answ = inputFields[i].value;
        }
      }

      form_data.append('answer', answ);
      form_data.append('user_id', window.USER_META['id']);
      DCS.common.postFormData(DCS.common.API.addAnswer, form_data,
      course.addAnswerCallback.bind(DCS.course, form_data));
    },
    createErrorText: function(error) {
      var errorText = document.createElement('p');
      if(DCS.course.errors[error]) {
        errorText.innerHTML = DCS.course.errors[error];
      }
      else {
        errorText.innerHTML = error;
      }

      errorText.className = 'text-medium';

      return errorText;
    },
    clearResponseBoxes: function() {
      Array.prototype.slice.call(document.getElementsByClassName('responseBox')).forEach(
          function(box) {
            box.value = '';
      });
    },
    addQuestionCallback: function(form_data, json) {
      var resp = JSON.parse(json)
      if('error' in resp) {
        var localResponseContainer = document.getElementById('askContainer');
        var errorTextEle = this.createErrorText(resp['error']);
        $(localResponseContainer).prepend(errorTextEle);
      }
      else {
        this.addQuestionToDOM(form_data, resp['question_id']);
        this.clearResponseBoxes();
      }
    },
    addAnswerCallback: function(form_data, json) {
      var resp = JSON.parse(json)
      if('error' in resp) {
        var qaBox = this.qaBoxWithQuestionId(form_data.get('question_id'));
        var errorTextEle = this.createErrorText(resp['error']);
        var localResponseContainer = qaBox.getElementsByClassName('responseContainer')[0];
        $(localResponseContainer).prepend(errorTextEle);
      }
      else {
        this.addAnswerToDOM(form_data, resp['answer_id']);
        this.clearResponseBoxes();
      }
    },
    addQuestionToDOM: function(question, question_id) {

      var subject = question.get('subject');
      var number = question.get('number');
      var term_year = question.get('term_year');
      var term_month = question.get('term_month');
      var question_content = question.get('question');
      var user_id = question.get('user_id');
      var questionThread = document.getElementById('discourseWrapper');
      var questionVotable = true;
      var questionVotes = 1;

      var questionTemplate = document.getElementById('questionTemplate');
      var questionTemplateClone = questionTemplate.cloneNode(true);
      questionTemplateClone.style.display = 'block';
      var qaBox = questionTemplateClone.getElementsByClassName('qabox')[0];
      qaBox.getElementsByClassName('deleteContainer')[0].style.display = "inline-block";
      qaBox.setAttribute('data-question-id', question_id);


      qaBox.getElementsByClassName('voteCounts')[0].getElementsByTagName("SPAN")[0].textContent = "1";
      qaBox.getElementsByClassName('answerCount')[0].getElementsByTagName("SPAN")[0].textContent = "0";

      qaBox.getElementsByClassName('time')[0].textContent = this.prettyDateAndTime();
      qaBox.getElementsByClassName('questionText')[0].textContent = 'Q: ' + question_content;

      var clickableVote = qaBox.getElementsByClassName('questionUpvote')[0];
      DCS.course.addQuestionVote(clickableVote);

      qaBox.getElementsByClassName('defResponseBox')[0].style.display = 'table-cell';
      document.getElementById('discourseWrapper').appendChild(qaBox);
      DCS.course.setupVotes();
      DCS.course.bindAddAnswer();
      DCS.course.bindDelete();
    },
    prettyDateAndTime: function() {
      var now = new Date();
      return [(now.getMonth() + 1), now.getDate(), now.getFullYear()].join('/');
    },
    addAnswerToDOM: function(answer, answerId) {

      var question_id = answer.get('question_id');
      var answerContent = answer.get('answer');
      var user_id = answer.get('user_id');

      var answerTemplate = document.getElementById('answerTemplate');
      var answerTemplateClone = answerTemplate.cloneNode(true);
      answerTemplateClone.style.display = 'block';
      var answerBox = answerTemplateClone.getElementsByClassName('qaResponse')[0];
      answerBox.setAttribute("data-answer-id", answerId);

      if (window.USER_META['role'] == 'student') {
        answerBox.getElementsByClassName('verif')[0].style.display = 'none';
      }

      answerBox.getElementsByClassName('votes')[0].getElementsByTagName("SPAN")[0].textContent = "1";
      answerBox.getElementsByClassName('responseDeleteContainer')[0].style.display = "table-cell";

      answerBox.getElementsByClassName('asker')[0].getElementsByTagName("P")[0].textContent = window.USER_META['name'] + ", ";
      answerBox.getElementsByClassName('asker')[0].getElementsByTagName("SPAN")[0].textContent = window.USER_META['role'];

      answerBox.getElementsByClassName('time')[0].textContent = this.prettyDateAndTime();
      answerBox.getElementsByClassName('questionText')[0].textContent = 'A: ' + answerContent;

      var clickableVote = answerBox.getElementsByClassName('responseUpvote')[0];
      DCS.course.addQuestionVote(clickableVote);

      var qaBox = DCS.course.qaBoxWithQuestionId(question_id);
      var parent = qaBox.getElementsByClassName('responseWrapperOut')[0];
      $(parent).prepend(answerBox);

      DCS.course.setupVotes();
      DCS.course.bindDelete();
    },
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
      animateRotate : false,

      //Boolean - Whether we animate scaling the Doughnut from the centre
      animateScale : false,

      //String - A legend template
      legendTemplate : "<ul class=\"<%=name.toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].label){%><%=segments[i].label%><%}%></li><%}%></ul>",
      legend: {
          display: false
        }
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
      var dataToChart = {};
      dataToChart['labels'] = [];
      dataToChart['datasets'] = [
        {
          data: [],
          backgroundColor: [],
          hoverBackgroundColor: []
        }
      ];
      for (var i = 0; i < data.length; i++) {
        dataToChart['labels'].push(data[i]['label']);
        dataToChart['datasets'][0]['data'].push(data[i]['value']);
        dataToChart['datasets'][0]['backgroundColor'].push(data[i]['color']);
        dataToChart['datasets'][0]['hoverBackgroundColor'].push(data[i]['highlight']);
      }
      var myDoughnutChart = new Chart(ctx, {
          type: 'doughnut',
          data: dataToChart,
          options: chartOptions
      });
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
      var ele_btn = ele.getElementsByTagName('button')[0];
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
          meeting_item.style.fontFamily = 'Semibold';
          meeting_item.style.color = '#44CF5E';
          meeting_time.style.fontFamily = 'Semibold';
          meeting_time.style.color = '#44CF5E';
          meeting_time.style.padding = '0px';
        }
        var meetingFormat = this.mapMeetingType(meeting['type']);
        meeting_item.innerText = meetingFormat + ' on ' + meeting['days'].join(', ') + ' at ' + meeting['location'];
        meeting_time.textContent = ' ' + meeting['start_time'] + ' - ' + meeting['end_time'];
        meeting_time.className = 'text-small';
        meeting_item.appendChild(meeting_time);
        meetings_list.appendChild(meeting_item);
      }

      var add_btn = sectionCardItem.getElementsByClassName('add_btn')[0];
      var del_btn = sectionCardItem.getElementsByClassName('del_btn')[0];
      if(Object.keys(window.STUDENT_COMPLETION).length > 0) {
        this.wire_add_del_btn(add_btn, section['id']);
        this.wire_add_del_btn(del_btn, section['id']);
        if(section['id'] in window.ADDED_COURSES) {
          add_btn.style.display = 'none';
          del_btn.style.display = '';
        }
      }
      else {
        add_btn.style.display = 'none';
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
    addMeetingToDOM: function (container, meeting, futureMeetingType) {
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
      var meetingType = this.mapMeetingType(meeting['type']);
      timeSpan.textContent = meetingType + ", " + cOfMeet['start_time'] + " to " + cOfMeet['end_time'];
      daysOfWeek.textContent = cOfMeet['days'].join(', ') + " at " + cOfMeet['location'];
      var futureMeetingType = this.mapMeetingType(futureMeetingType);
      totalMeetings.textContent =  'View ' + futureMeetingType + (meeting['crn'].length > 1 ? 's' : '') + ' (' + meeting['crn'].length + ')';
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
        case ("D/L"):
          return ("Discussion/Lab");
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
      if(meetings.length == 1) {
        for (var i = 0; i < meetings[0]['obj'].length; i++) {
          var crn = meetings[0]['obj'][i]['crn'][0];
          var section = this.fetchSectionByCRN(crn);
          section = this.build_section_card(section, columnContainer.id);
          columnContainer.appendChild(section);
        }
        sectionContainer.appendChild(columnContainer);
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
      $("#section_instructor_select").change(this.onInstructorChange.bind(this));
      $("#select_teacher_per_term_data").change(this.populateTeacher.bind(this));
      $("#per_term_data").change(this.populateTerm.bind(this));
      var instructors = window.COURSE['grades'].map(function(grade) {
        return grade['instructor'];
      });
      var instructorsDeDuped = _.uniq(instructors);
      instructorsDeDuped.forEach(function(teacher) {
        $('#select_teacher_per_term_data').append($("<option></option>").attr("value", teacher).text(teacher));
      });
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
    showStatsOnGradeChart: function(instructorGradeStats) {
      var ctx = $("#display_grade_spread").get(0).getContext("2d");
      var idxOfAverage = instructorGradeStats['letters'].indexOf(instructorGradeStats['avg_letter_grade']);
      backgroundColorArray = [];
      hoverBackgroundColorArray = [];
      borderColorArray = [];
      borderColorHoverArray = [];
      for (var i = 0; i < instructorGradeStats['letters'].length; i++) {
        if(i == idxOfAverage) {
          backgroundColorArray.push("#FFBFCA");
          hoverBackgroundColorArray.push("#FA98A9");
          borderColorArray.push("#FF5471");
          borderColorHoverArray.push("#FF3657");
        } else {
          backgroundColorArray.push("#c6f6eb");
          hoverBackgroundColorArray.push("#84ecd4");
          borderColorArray.push("#65F7D6");
          borderColorHoverArray.push("#50DEBD");
        }
      }

      var data = {
        labels: instructorGradeStats['letters'],
        datasets: [{
            label: "Grade Distributions for " + instructorGradeStats['instructor'],
            backgroundColor: backgroundColorArray,
            borderColor: borderColorArray,
            borderWidth: 1,
            hoverBackgroundColor: hoverBackgroundColorArray,
            hoverBorderColor: borderColorHoverArray,
            data: instructorGradeStats['distributions']
          }],
      };
      var myBarChart = new Chart(ctx, {
          type: 'bar',
          data: data,
          options: {
            legend: {
              display: false
            },
            animation: false,
            scales: {
              yAxes: [{
                ticks: {
                  callback: function(value, index, ticks) {
                    return (value + '%');
                  }
                },
              }]
            },
            tooltips : {
              callbacks: {
                title: function(tooltipItems, data) {
                  return(instructorGradeStats['counts'][tooltipItems[0]['index']] + " students");
                },
                label: function(tooltipItems, data) {
                  if(idxOfAverage == tooltipItems['index']) {
                    return("Average: " + instructorGradeStats['distributions'][tooltipItems['index']].toFixed(2) + "%");
                  } else {
                    return(instructorGradeStats['distributions'][tooltipItems['index']].toFixed(2) + "%");
                  }
                }
              }
            }
          }
        });

    },
    loadGraph: function() {
        $('#display_grade_spread').remove();
        $('#appendGrades').append('<canvas id="display_grade_spread" style = "height: auto; width: 100%"></canvas>');
        var instructor = $("#select_teacher_per_term_data option:selected").text();
        var term_spec = $("select[name='fetch_per_term_data']").find('option:selected');
        var term_month = term_spec.val();
        var term_year = term_spec.text().substring(term_spec.text().length-4, term_spec.text().length);
        var instructorGradeStats = window.COURSE['grades'].filter(function(grade) {
          return grade['instructor'] == instructor && grade['term_year'] == term_year && grade['term_month'] == term_month;
        })[0];
        /*instructorGradeStats['letters'] = instructorGradeStats['letters'].map(function(letter) {
          if(letter == instructorGradeStats['avg_letter_grade']) {
            return letter + ' avg';
          }
          else {
            return letter;
          }
        });*/

        this.showStatsOnGradeChart(instructorGradeStats);
    },
    setupEnrollment: function() {
      var enrollment_samples = window.COURSE['live_enrollment'];
      var maxEnrollment = window.COURSE['total_max_enrollment'];
      if(window.COURSE['live_enrollment'].length == 0) {
        if(window.COURSE['historical_enrollment'].length == 0){
          return;
        }
        else {
          enrollment_samples = window.COURSE['historical_enrollment']['samples'];
          var lastSample = enrollment_samples[enrollment_samples.length - 1];
          maxEnrollment = lastSample['enrolled_seats'] + lastSample['available_seats'];
        }
      }
      var times_formatted = enrollment_samples.map(function(enrollment) {
        return new Date(enrollment['timestamp'] * 1000);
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
      var waitlist_samples_no_nulls = waitlist_samples.filter(function(count) { return count > 0; });
      var waitlistHasNonzeroSamples = (waitlist_samples_no_nulls.length > 0);

      var maxSeats = Math.max.apply(null, waitlist_samples_no_nulls) || Math.max.apply(null, enrollment_counts);

      if(!maxSeats || maxSeats < maxEnrollment) {
        maxSeats = maxEnrollment;
      }

      var dataSet = [['Day', 'Enrolled', 'Max']];
      if(waitlistHasNonzeroSamples) { // Only show waitlist if it exists
        dataSet[0].push('Waitlist');
      }
      for (var i = 0; i < times_formatted.length; i++) {
        var sample = [times_formatted[i], enrollment_counts[i], maxEnrollment];
        if(waitlistHasNonzeroSamples) {
          sample.push(waitlist_samples[i]);
        }
        dataSet.push(sample);
      }

      var step = parseInt(times_formatted.length / this.ENROLLMENT_NUM_TICKS);
      var ticks = [];
      for(var i = 0; i < times_formatted.length; i++) {
        if(i % step == 0) {
          ticks.push(times_formatted[i]);
        }
      }
      var days = [];
      var seats = [];
      var max = [];
      var waitlist = [];
      for (var i = 1; i < dataSet.length; i++) {
        var timeString = dataSet[i][0].getMonth()+1 + "/" + dataSet[i][0].getDate() + "/" + dataSet[i][0].getFullYear();
        days.push(timeString);
        seats.push(dataSet[i][1]);
        max.push(dataSet[i][2]);
        waitlist.push(dataSet[i][3]);
      }
      var chart_canvas_container = document.getElementById('chart_div');
      var canvas = document.createElement('canvas');
      chart_canvas_container.appendChild(canvas);
      var ctx = chart_canvas_container.childNodes[0].getContext("2d");
      var data = {
        labels: days,
        datasets: [
          {
            label: "Seats",
            fill: false,
            lineTension: 0.1,
            backgroundColor: "#50E3C2",
            borderColor: "#50E3C2",
            borderCapStyle: 'butt',
            borderDash: [],
            borderDashOffset: 0.0,
            borderJoinStyle: 'miter',
            pointBorderColor: "#50E3C2",
            pointBackgroundColor: "#50E3C2",
            pointBorderWidth: 1,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: "#50E3C2",
            pointHoverBorderColor: "#50E3C2",
            pointHoverBorderWidth: 2,
            pointRadius: 2,
            pointHitRadius: 10,
            data: seats,
          },
          {
            label: "Max",
            fill: false,
            lineTension: 0,
            backgroundColor: "#5AA3E8",
            borderColor: "#5AA3E8",
            borderCapStyle: 'butt',
            borderDash: [],
            borderDashOffset: 0.0,
            borderJoinStyle: 'miter',
            pointBorderColor: "rgba(75,192,192,1)",
            pointBackgroundColor: "#fff",
            pointBorderWidth: 0,
            pointHoverRadius: 0,
            pointHoverBackgroundColor: "rgba(75,192,192,1)",
            pointHoverBorderColor: "rgba(220,220,220,1)",
            pointHoverBorderWidth: 0,
            radius: 0,
            pointHitRadius: 0,
            data: max,
          },
          {
            label: "Waitlist",
            fill: false,
            lineTension: 0,
            backgroundColor: "rgba(255,99,132,1)",
            borderColor: "rgba(255,99,132,1)",
            borderCapStyle: 'butt',
            borderDash: [],
            borderDashOffset: 0.0,
            borderJoinStyle: 'miter',
            pointBorderColor: "rgba(75,192,192,1)",
            pointBackgroundColor: "#fff",
            pointBorderWidth: 0,
            pointHoverRadius: 0,
            pointHoverBackgroundColor: "rgba(75,192,192,1)",
            pointHoverBorderColor: "rgba(220,220,220,1)",
            pointHoverBorderWidth: 0,
            radius: 0,
            pointHitRadius: 0,
            data: waitlist,
          }
        ]
      }
      var options = {
        responsive: true,
        elements: {
          point: {
            //radius: 0
          }
        },
        legend: {
          onClick: function() {}
        },
        scales: {
          xAxes: [{
            ticks: {
              maxTicksLimit: 10
            },
          }]
        },
        tooltips: {
          callbacks:{
            title: function(tooltipItems, data) {
                return(tooltipItems[0]['xLabel']);
            },
            label: function(tooltipItems, data) {
                return("Seats filled: " + data['datasets'][0]['data'][tooltipItems['index']]);
            },
            footer: function(tooltipItems, data) {
              if(data['datasets'][2]['data'][tooltipItems[0]['index']] === undefined) {
                return("Waitlist: " + 0);
              } else {
                // Waitlist samples are inflated to appear above enrollment; subtract enrolled to get true WL length
                var wListAdjusted = data['datasets'][2]['data'][tooltipItems[0]['index']] - data['datasets'][1]['data'][tooltipItems[0]['index']];
                return("Waitlist: " + wListAdjusted);
              }
            }
          }
        }
      };
      var myLineChart = new Chart(ctx, {
          type: 'line',
          data: data,
          options: options
      });

    },
    patch_css: function() {
      $( "#course_sections .sec_ctr:nth-last-child(1)" ).css('border-bottom', 'none');
      if(!(window.COURSE['sections'].length%2)) {
        $( "#course_sections .sec_ctr:nth-last-child(2)" ).css('border-bottom', 'none');
      }
    },
    bindAddAnswer: function() {
      Array.prototype.slice.call(document.getElementsByClassName('submitResponseToQuestion')).forEach(function(ele) {
        ele.removeEventListener('click', DCS.course.addAnswer);
        ele.addEventListener('click', DCS.course.addAnswer);
      });
    },
    bindDelete: function() {
      var _dcsScope = this;
      Array.prototype.slice.call(document.getElementsByClassName('deleteQuestion')).forEach(
        function(deleteEle) {
          deleteEle.addEventListener('click', DCS.course.delQuestion.bind(_dcsScope));
        });
      Array.prototype.slice.call(document.getElementsByClassName('deleteAnswer')).forEach(
        function(deleteEle) {
          deleteEle.addEventListener('click', DCS.course.delAnswer.bind(_dcsScope));
        });
    },
    setupQuestions: function() {
      var questionPrompt = document.getElementById('questionPrompt');
      if(!questionPrompt) {
        return;
      }
      questionPrompt.addEventListener("click", this.addQuestion.bind(this));
      this.bindAddAnswer();
      this.bindDelete();
    },
    setupVotes: function () {
      var allQuestions = document.getElementsByClassName('questionUpvote');
      var allAnswers = document.getElementsByClassName('responseUpvote');
      for (var i = 0; i < allQuestions.length; i++) {
        this.addQuestionVote(allQuestions[i]);
      }
      for (var i = 0; i < allAnswers.length; i++) {
        this.addResponseVote(allAnswers[i]);
      }
    },
    _init: function() {
      this.sectionModalListener();
      this.sectionPath = [];
      //this.loadSectionsDriver();
      this.loadCourseProgression();
      this.ENROLLMENT_NUM_TICKS = 10;
      this.setupEnrollment();
      this.initialpopulateTeacher();
      var resetButton = document.getElementById('resetButton');
      /*resetButton.addEventListener("click", function() {
        DCS.course.loadSectionsDriver();
      }, false);*/
      if($("#instructor_analytics").css('display') != 'none') {
        this.populateTeacher();
      }
      this.patch_css();
      this.setupQuestions();
      this.setupVotes();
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
    roleListener: function() {
      $('#IDstudentsTab').click(function(){
        $('#IDstudentsTab').toggleClass('onSelect offSelect');
        $('#IDteachersTab').toggleClass('onSelect offSelect');
        $('.student').toggleClass('dplyes dplno');
        $('.teacher').toggleClass('dplyes dplno');
      });

      $('#IDteachersTab').click(function(){
        $('#IDstudentsTab').toggleClass('onSelect offSelect');
        $('#IDteachersTab').toggleClass('onSelect offSelect');
        $('.student').toggleClass('dplyes dplno');
        $('.teacher').toggleClass('dplyes dplno');
      });
    },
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
      this.roleListener();
      this.major_input_container = document.getElementById('major_input_container');
      this.major_select_container = document.getElementsByClassName('major_select_and_remove')[0];

      var add_major_btn = document.getElementById('add_major');
      add_major_btn.addEventListener('click', this.addMajor.bind(this));
    }
  },
  schedule: {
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
          delete newMeetingsList[dayGroup];
        }
      }
      for (dayGroup in newMeetingsList) {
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
        var spacer = document.createElement('div');
        spacer.className = 'area_card_spacer';
        progressCard.appendChild(spacer);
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
          maintainAspectRatio: true,
          responsive: true,
          legendTemplate : "<ul class=\"<%=area['name'].toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].value){%><%=segments[i].value segments[i].label%><%}%></li><%}%></ul>",
          legend: {
              display: false
            },
            animation: false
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
      var dataToChart = {};
      dataToChart['labels'] = [];
      dataToChart['datasets'] = [
        {
          data: [],
          backgroundColor: [],
          hoverBackgroundColor: []
        }
      ];
      for (var i = 0; i < data.length; i++) {
        dataToChart['labels'].push(data[i]['label']);
        dataToChart['datasets'][0]['data'].push(data[i]['value']);
        dataToChart['datasets'][0]['backgroundColor'].push(data[i]['color']);
        dataToChart['datasets'][0]['hoverBackgroundColor'].push(data[i]['highlight']);
      }
      var myDoughnutChart = new Chart(ctx, {
          type: 'doughnut',
          data: dataToChart,
          options: chartOptions
      });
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
    if(active_page && active_page in this) {
      this.common.headerDropdown();
      var page = this[active_page];
      if(page)
        page._init();
    }
    DCS.common.loadSassVariables();
  }
};
if(typeof $ != 'undefined') {
  $(document).ready(function() {
    DCS.start();
  });
}
else {
  window.onload = DCS.start;
}
