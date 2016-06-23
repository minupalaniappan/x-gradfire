
var DCS = {
  //adding major page
  constants: {
    DATA_WAITING_RESPONSE: "awaitingResponse"
  },
  course: {
    errors: {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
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
    addQuestionVote: function(upvoteLink) {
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
        for (var area in impactedAreas) {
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
        for (var grade in window.COURSE['grades']) {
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
            for (var section_grade in window.COURSE['grades']){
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
        for (var section_grade in window.COURSE['grades']){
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

        this.showStatsOnGradeChart(instructorGradeStats);
    },
    dataForEnrollmentChart: function(enrollment_samples, maxEnrollment) {
      if(!enrollment_samples) {
        return {days: [], seats: [], max: [], waitlist: []};
      }
      if(!maxEnrollment) {
        var lastSample = enrollment_samples[enrollment_samples.length - 1];
        maxEnrollment = lastSample['enrolled_seats'] + lastSample['available_seats'];
      }
      var times_formatted = enrollment_samples.map(function(enrollment) {
        return enrollment['days_since_reg_start'];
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
        dataSet.push(sample);
      }
      if(waitlistHasNonzeroSamples) {
        _.each(dataSet, function(sample, index) {
          sample.push(waitlist_samples[index]);
        });
      }

      var days = [];
      var seats = [];
      var max = [];
      var waitlist = [];
      for (var i = 1; i < dataSet.length; i++) {
        days.push(dataSet[i][0]);
        seats.push(dataSet[i][1]);
        max.push(dataSet[i][2]);
        waitlist.push(dataSet[i][3]);
      }

      return {days: days, seats: seats, max: max, waitlist: waitlist};
    },
    ENROLLMENT_DATASET_INDICES: {
      liveEnrolled: 0,
      liveMax: 1,
      liveWaitlist: 2,
      historicalEnrolled: 3,
      historicalMax: 4,
      historicalWaitlist: 5,
      historicalDays: 6
    },
    setupEnrollment: function() {
      var enrollment_samples = window.COURSE['live_enrollment'];
      var live = this.dataForEnrollmentChart(enrollment_samples, window.COURSE['total_max_enrollment']);
      var historical = this.dataForEnrollmentChart(window.COURSE['historical_enrollment']['samples']);

      var chart_canvas_container = document.getElementById('chart_div');
      var canvas = document.createElement('canvas');
      chart_canvas_container.appendChild(canvas);
      var ctx = chart_canvas_container.childNodes[0].getContext("2d");
      var labels = (live.days.length > historical.days.length) ? live.days : historical.days;
      var data = {
        labels: labels,
        datasets: [
          {
            label: "Seats",
            lineTension: 0.1,
            backgroundColor: "rgba(80, 227, 194, 1)",
            borderColor: "rgba(80, 227, 194, 1)",
            radius: 0,
            pointHoverBackgroundColor: "#50E3C2",
            pointHoverBorderColor: "#50E3C2",
            pointHoverBorderWidth: 2,
            pointRadius: 2,
            pointHitRadius: 10,
            data: live.seats
          },
          {
            label: "Max",
            backgroundColor: "#5AA3E8",
            borderColor: "rgba(90,163,232,1)",
            data: live.max,
            lineTension: 0,
            pointRadius: 0,
            pointHitRadius: 0,
            radius: 0
          },
          {
            label: "Waitlist",
            backgroundColor: "rgba(255,99,132,1)",
            borderColor: "rgba(255,99,132,1)",
            pointBorderColor: "rgba(75,192,192,1)",
            pointBackgroundColor: "#fff",
            pointHoverBackgroundColor: "rgba(75,192,192,1)",
            pointHoverBorderColor: "rgba(220,220,220,1)",
            pointHoverBorderWidth: 0,
            radius: 0,
            data: live.waitlist,
            lineTension: 0,
            pointRadius: 0,
            pointHitRadius: 0
          },
          {
            data: historical.seats,
            lineTension: 0.1,
            backgroundColor: "#50E3C2",
            borderColor: "rgba(80, 227, 194, 0.5)",
            borderDash: [5,15],
            borderWidth: 2,
            pointRadius: 0,
            pointHitRadius: 0,
            pointHoverBackgroundColor: "rgba(75,192,192,1)",
            pointHoverBorderColor: "rgba(220,220,220,1)",
            radius: 0
          },
          {
            data: historical.max,
            pointRadius: 0,
            borderWidth: 2,
            backgroundColor: "#5AA3E8",
            borderColor: "rgba(90,163,232,0.5)",
            pointHitRadius: 0,
            radius: 0
          },
          {
            data: historical.waitlist,
            backgroundColor: "rgba(255,99,132,1)",
            borderWidth: 2,
            borderColor: "rgba(255,99,132,0.5)",
            pointBorderColor: "rgba(75,192,192,1)",
            pointBackgroundColor: "#fff",
            radius: 0,

            pointHoverBorderWidth: 0,
            pointRadius: 0,
            pointHitRadius: 0
          }
        ]
      };
      _.each(data.datasets, function(dataset) {
        _.extend(dataset, {fill: false,
          borderCapStyle: 'butt',
          borderDash: [],
          borderDashOffset: 0.0,
          borderJoinStyle: 'miter'
        });
      });
      var options = {
        responsive: true,
        elements: {
          point: {
            // radius: 0
          }
        },
        legend: {
          labels: {
            generateLabels: function(data) {
              // Only show legend for live datasets
              var liveDatasets = data['datasets'].slice(0, this.ENROLLMENT_DATASET_INDICES.liveWaitlist + 1);
              return liveDatasets.map(function(dataset, i) {
                return {
                  text: dataset.label,
                  fillStyle: dataset.backgroundColor,
                  hidden: false,
                  lineCap: dataset.borderCapStyle,
                  lineDash: dataset.borderDash,
                  lineDashOffset: dataset.borderDashOffset,
                  lineJoin: dataset.borderJoinStyle,
                  lineWidth: dataset.borderWidth,
                  strokeStyle: dataset.borderColor,

                  // Below is extra data used for toggling the datasets
                  datasetIndex: i
                };
              });
            }.bind(DCS.course)
          },
          onClick: function() {}
        },
        scales: {
          xAxes: [{
            id: 'time',
            ticks: {
              maxTicksLimit: 10,
              maxRotation: 0
            }
          }]
        },
        tooltips: {
          callbacks:{
            title: function(tooltipItems, data) {
              return tooltipItems[0]['xLabel'] + ' days';
            },
            label: function(tooltipItems, data) {
                var datasetIndex = tooltipItems['datasetIndex'];
                return("Seats filled: " + data['datasets'][datasetIndex]['data'][tooltipItems['index']]);
            },
            footer: function(tooltipItems, data) {
              var sampleIndex = tooltipItems[0]['index'];
              var datasetIndex = tooltipItems[0]['datasetIndex'];
              if(datasetIndex < this.ENROLLMENT_DATASET_INDICES.historicalEnrolled) {
                datasetIndex = this.ENROLLMENT_DATASET_INDICES.liveWaitlist;
              }
              else {
                datasetIndex = this.ENROLLMENT_DATASET_INDICES.historicalWaitlist;
              }
              var waitlistSampleForTooltip = data['datasets'][datasetIndex]['data'][sampleIndex];
              var waitlist = 0;

              if(waitlistSampleForTooltip !== undefined) {
                // Waitlist samples are inflated to appear above enrollment; subtract enrolled to get true WL length
                var enrolledDatasetIdx = (datasetIndex == this.ENROLLMENT_DATASET_INDICES.liveWaitlist) ? this.ENROLLMENT_DATASET_INDICES.liveEnrolled : this.ENROLLMENT_DATASET_INDICES.historicalEnrolled;
                var enrolledSample = data['datasets'][enrolledDatasetIdx]['data'][sampleIndex];
                waitlist = waitlistSampleForTooltip - enrolledSample;
              }

              return("Waitlist: " + waitlist);

            }.bind(DCS.course)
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
    emptySectionClone: function() {
      var sectionContainers = document.getElementsByClassName('sectionContainer');
      sectionContainers = Array.prototype.slice.call(sectionContainers);
      var filteredToClone = sectionContainers.filter(function(container) { return container.className.split(' ').indexOf('clone') != -1; });
      return filteredToClone[0].cloneNode(true);
    },
    showSections: function() {
      /* organizes sections based on DCS.course.sectionModalParameters
        which supports the following keys:
        {
          teacher:
          sort:
          onlyWithSeats:
        }
      */

      var sections = window.COURSE['sections'];
      var sectionModalParameters = DCS.course.sectionModalParameters;
      if('teacher' in sectionModalParameters) {
        var sections = sections.filter(function(section) {
          return section.instructor === sectionModalParameters['teacher'];
        });
      }

      if('onlyWithSeats' in sectionModalParameters) {
        var sections = DCS.course.filterOnlySeatsAvailable(sections);
      }

      var sort = sectionModalParameters['sort'] || 'seatsAvailable';
      sections = DCS.course.sortSections(sections, sort);

      var sectionListEle = document.getElementById('sectionList');
      sectionListEle.innerHTML = '';
      for (var i = 0; i < sections.length; i++) {
        var clonedSectionDiv = this.emptySectionClone();
        clonedSectionDiv.style.display = "block";
        clonedSectionDiv.getElementsByClassName("courseNum")[0].setAttribute("crn", sections[i]['crn']);
        clonedSectionDiv.getElementsByClassName('courseNum')[0].textContent = sections[i]['section'];
        var tableMeta = clonedSectionDiv.getElementsByClassName('tableMeta')[0];
        var btnContainer = clonedSectionDiv.getElementsByClassName('btnContainer')[0];
        var meetingContainer = clonedSectionDiv.getElementsByClassName('meetingWrapper')[0];
        tableMeta.getElementsByClassName("instructor")[0].textContent = "Instructor: " + sections[i]['instructor'];
        tableMeta.getElementsByClassName("seats")[0].textContent = "Seats: " + sections[i]['available_seats'];
        tableMeta.getElementsByClassName("waitlist")[0].textContent = "Waitlist: " + sections[i]['waitlist_length'];
        tableMeta.getElementsByClassName('crn')[0].textContent = 'CRN: ' + sections[i]['crn'];
        btnContainer.getElementsByClassName("courseBtn")[0].textContent = "Add";
        btnContainer.getElementsByClassName("courseBtn")[0].id = "addBtn";
        btnContainer.getElementsByClassName("courseBtn")[0].setAttribute("courseID", sections[i]['id']);
        btnContainer.getElementsByClassName("courseBtn")[0].setAttribute("crn", sections[i]['crn']);
        btnContainer.getElementsByClassName("courseBtn")[0].setAttribute("event", false);
        for (var p = 0; p < sections[i]['meetings_sorted_time'].length; p++) {
          var meeting = sections[i]['meetings_sorted_time'][p];
          var specificContainer = document.getElementById("meetingClone").cloneNode(true);
          specificContainer.style.display = "block";
          specificContainer.getElementsByClassName("type")[0].textContent = meeting['prettyType'];
          specificContainer.getElementsByClassName("location")[0].textContent = meeting['location'];
          specificContainer.getElementsByClassName("timeSpan")[0].textContent = meeting['start_time'] + " to " + meeting['end_time'];
          specificContainer.getElementsByClassName("days")[0].textContent = meeting['days'].toString();
          meetingContainer.appendChild(specificContainer);
        }
        sectionListEle.appendChild(clonedSectionDiv);
      }
      DCS.course.checkIfUser();
    },
    listenForInstructorChange: function() {
      var teacherList = document.getElementById('teachers');
      teacherList.addEventListener("change", function(option) {
        var teacherSelected = option.target.value;
        if(teacherSelected == 'All') {
          delete DCS.course.sectionModalParameters['teacher'];
        } else {
          DCS.course.sectionModalParameters['teacher'] = teacherSelected;
        }
        DCS.course.showSections();
      });
    },
    listenForSeatsAvailableFilterChange: function() {
      var availSeats = document.getElementById('chkOnlyWithSeats');
      availSeats.addEventListener("change", function(option) {
        var checked = option.target.checked;
        DCS.course.sectionModalParameters['onlyWithSeats'] = checked;
        DCS.course.showSections();
      });
    },
    initStateAvailable: function() {
      var checked = document.getElementById('chkOnlyWithSeats').checked;
      if(checked) {
        DCS.course.filterOnlySeatsAvailable();
      }
    },
    initSortAvailable: function() {
      var sort = document.getElementById("sorts").value;
      DCS.course.sortSections(sort);
    },
    listenForSortChange: function() {
      var sort = document.getElementById("sorts");
      sort.addEventListener("change", function(option) {
        var typeOfSort = option.target.value;
        DCS.course.sectionModalParameters['sort'] = typeOfSort;
        DCS.course.showSections();
      });
    },
    sortSections: function(sections, sortType) {
      if(sortType === 'seatsAvailable') {
        return DCS.course.sortBySeatsAvailable(sections);
      } else if (sortType == 'sectionNumber') {
        return DCS.course.sortBySectionNumber(sections);
      }
    },
    collectSectionContainersFromDOM: function() {
      var sectionList = document.getElementById('sectionList');
      var sectionContainers = sectionList.getElementsByClassName('sectionContainer');
      sectionContainers = Array.prototype.slice.call(sectionContainers);

      var sectionContainersAndDetail = []; // collect phase one
      sectionContainers.forEach(function(sectionContainer) {
        var crn = sectionContainer.getElementsByClassName("courseNum")[0].getAttribute("crn");
        var detail = _.find(window.COURSE['sections'], function(section) { return section['crn'] == crn; });
        sectionContainersAndDetail.push({
          'container': sectionContainer,
          'detail': detail,
        });
      });

      return sectionContainersAndDetail;
    },
    sortBySeatsAvailable: function(sections) {
      /* Sorts sections with lowest seats available first,
       but placing sections with 0 seats available (technically 'lowest', hence this extra code)
       at the end, sorted by waitlist. */

      // Partition sections
      var sectionsPartitionedBySeatsAvailable = _.partition(sections, function(section) {
        return section['available_seats'] == 0;
      });
      var sectionsWithoutSeatsAvailable = sectionsPartitionedBySeatsAvailable[0];
      var sectionsWithSeatsAvailable = sectionsPartitionedBySeatsAvailable[1];
      // Sort
      sectionsWithSeatsAvailable = _.sortBy(sectionsWithSeatsAvailable, function(section) {
        return section['available_seats'];
      });
      sectionsWithoutSeatsAvailable = _.sortBy(sectionsWithoutSeatsAvailable, function(section) {
        return section['waitlist_length'];
      });

      return sectionsWithSeatsAvailable.concat(sectionsWithoutSeatsAvailable);
    },
    sortBySectionNumber: function (sections) {
      return _.sortBy(sections, function(section) {
        return section['section'];
      });
    },
    filterOnlySeatsAvailable: function(sections) {
      return sections.filter(function(section) {
        return section['available_seats'] > 0;
      });
    },
    setIndividualListener: function(btnIndividual) {
      btnIndividual.addEventListener("click", function(option) {
        var target = option.target;
        var courseId = target.getAttribute("courseID");
        if(target.id == 'addBtn') {
            DCS.course.addCourseBtn(courseId, target);
        }
        else if(target.id == 'swapBtn') {
          var delBtnID = document.getElementById("delBtn").getAttribute("courseID");
          DCS.course.swapCourseBtn(delBtnID,courseId, target);
        }
        else if(target.id == 'delBtn') {
          DCS.course.delCourseBtn(courseId, target);
        }
      });
      btnIndividual.setAttribute("event", true);
    },
    addEventListenerToButtons: function () {
      var sectionList = document.getElementById('sectionList');
      var allCourseBtns = sectionList.getElementsByClassName('courseBtn');
      for (var i = 0; i < allCourseBtns.length; i++) {
        var btn = allCourseBtns[i];
        var isEvent = ("true" === btn.getAttribute("event"));
        if(!isEvent) {
          DCS.course.setIndividualListener(allCourseBtns[i]);
        }
      }
    },
    fetchSectionByID: function (id) {
        var sec  = window.COURSE['sections'].filter(function(section) {
            return section['id'] == id;
        })[0];
        return (sec);
    },
    fetchSectionByAddedCourseGivenID: function(id) {
      var courses = window.ADDED_COURSES;
      for (var i = 0; i < courses.length; i++) {
        for (var p = 0; p < courses[i][1].length; p++) {
          var course = courses[i][1][p];
          if(course['id'] == parseInt(id)) {
            return (course);
          }
        }
      }
    },
    findPosition: function(course) {
      var term_month = course['term_month'];
      var term_year = course['term_year'];
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        var termAndYear = window.ADDED_COURSES[i][0];
        if(termAndYear[0] == term_year && termAndYear[1] == term_month) {
          return (i);
        }
      }
    },
    fetchDropDown: function() {
      return (document.getElementById("schedule_dropdown").getElementsByClassName("wrapper-block")[0]);
    },
    determineTermContainerGivenID: function (id) {
      var course = DCS.course.fetchSectionByID(id);
      var termChildren = document.getElementsByClassName("termStyle");
      for (var i = 0; i < termChildren.length; i++) {
        termMonth = termChildren[i].getAttribute("termMonth");
        termYear = termChildren[i].getAttribute("termYear");
        if (course['term_month'] == parseInt(termMonth) && course['term_year'] == parseInt(termYear)) {
          return (termChildren[i]);
        }
      }
      var section = DCS.course.constructTermSection(course['term_month'], course['term_year']);
      var dropdown = DCS.course.fetchDropDown();
      dropdown.appendChild(section);
      return (section.getElementsByClassName("classWrapper")[0]);
    },
    constructTermSection: function (termMonth, year) {
      var termSection = document.getElementById("termContainerClone").cloneNode(true);
      var termSectionsToClear = termSection.getElementsByClassName("dropDownCloneContainer");
      var termChild = termSection.getElementsByClassName("termContainer")[0];
      termChild.setAttribute("termMonth", termMonth);
      termChild.setAttribute("termYear", year);
      var termSession = window.PRETTY_SESSION_BY_MONTH[termMonth];
      termChild.getElementsByClassName("metaData")[0].textContent = termSession + ", " + year;
      termChild.className = "termStyle";
      termSection.style.display = "block";
      termSection.id = "termContainerCloneDone";
      return (termSection);
    },
    addTermToDropDown: function (term, year, courseArray) {
      var dropdown = DCS.course.fetchDropDown();
      var termSection = DCS.course.constructTermSection(term, year);
      var termWrapper = termSection.getElementsByClassName("classWrapper")[0];
      for (var p = 0; p < courseArray.length; p++) {
        var course = courseArray[p];
        DCS.course.addSectionToDropDown("", course, termWrapper);
      }
      dropdown.appendChild(termSection);
    },
    addSectionToDropDown: function(id, courseObj, container) {
      var course;
      if (courseObj) {
        course = courseObj;
      } else {
        course = DCS.course.fetchSectionByID(id);
      }
      //var dropdown = DCS.course.fetchDropDown();
      var courseCount = parseInt(document.getElementById("addedClassesCounter").textContent)
      courseCount++;
      document.getElementById("addedClassesCounter").textContent = courseCount;
      var cloneSection = document.getElementById("dropdownClone").cloneNode(true);
      cloneSection.getElementsByClassName("idContainer")[0].setAttribute("id", course['id']);
      cloneSection.getElementsByClassName('section')[0].textContent = course['section'];
      cloneSection.getElementsByClassName("link")[0].href = course['url'];
      cloneSection.getElementsByClassName("link")[0].textContent = course['subject'] + course['number'];
      cloneSection.getElementsByClassName("crn")[0].textContent = 'CRN: ' + ' ' + course['crn'];
      cloneSection.getElementsByClassName("instructor")[0].textContent = course['instructor'];
      cloneSection.getElementsByClassName("delBtn")[0].setAttribute("courseID", course['id']);
      cloneSection.getElementsByClassName("delBtn")[0].addEventListener("click", DCS.course.delById, true);
      cloneSection.style.display = "block";
      container.appendChild(cloneSection);
    },
    deleteSectionToDropDown: function(id) {
      var course = DCS.course.fetchSectionByAddedCourseGivenID(id);
      var courseCount = parseInt(document.getElementById("addedClassesCounter").textContent)
      courseCount--;
      document.getElementById("addedClassesCounter").textContent = courseCount;
      var dropdown = DCS.course.fetchDropDown();
      var courseContainers = dropdown.getElementsByClassName("dropDownCloneContainer");
      for (var i = 0; i < courseContainers.length; i++) {
        var id = courseContainers[i].getElementsByClassName("idContainer")[0].getAttribute("id");
        if (parseInt(course['id']) == parseInt(id)) {
          var $objectToRemove = $(courseContainers[i]);
          $objectToRemove.remove();
        }
      }
    },
    generateDropDownDeletes: function () {
      var delContainers = document.getElementsByClassName("delAction");
      for (var i = 0; i < delContainers.length; i++) {
        var delBtn = delContainers[i].getElementsByClassName("delBtn")[0];
        delBtn.addEventListener("click", DCS.course.delById, true);
      }
    },
    delById: function () {
      DCS.common.delCourse(parseInt(this.getAttribute("courseID")));
      DCS.course.deleteSectionToDropDown(this.getAttribute("courseID"));
      if (DCS.course.hasCourseType(this.getAttribute("courseID"))) {
        var container = document.getElementById('sectionList');
        var containerChildren = container.getElementsByClassName("sectionContainer");
        DCS.course.generateArrayOfAddBtns(containerChildren);
      }
      DCS.course.delTermSection(this.getAttribute("courseID"));
      DCS.course.delSectionToWindow(parseInt(this.getAttribute("courseID")));
    },
    onLoadDropdown: function() {
      var courses = window.ADDED_COURSES;
      for(var i = 0; i < courses.length; i++) {
        var year = courses[i][0][0];
        var term = courses[i][0][1];
        DCS.course.addTermToDropDown(term, year, courses[i][1]);
      }
      DCS.course.generateDropDownDeletes();
    },
    swapSectionToDropDown: function(id1, id2) {
      DCS.course.deleteSectionToDropDown(id1);
      var container = DCS.course.determineTermContainerGivenID(id2);
      DCS.course.addSectionToDropDown(id2, "", container);
    },
    delTermSection: function(id) {
      var course = DCS.course.fetchSectionByAddedCourseGivenID(id);
      var year = course['term_year'];
      var term = course['term_month'];
      var containers = document.getElementsByClassName("termStyle");
      for (var i = 0; i < containers.length; i++) {
        var thisYear = parseInt(containers[i].getAttribute("termYear"));
        var thisTerm = parseInt(containers[i].getAttribute("termMonth"));
        if (term == thisTerm && year == thisYear) {
          var wrapper = containers[i].getElementsByClassName("classWrapper")[0];
          if(wrapper.children.length == 1) {
            $(containers[i]).remove();
          }
        }
      }
    },
    addSectionToWindow: function(id) {
      var course = DCS.course.fetchSectionByID(id);
      var index = DCS.course.findPosition(course);
      if(typeof(index) === 'undefined') {
        window.ADDED_COURSES.push([[course['term_year'], course['term_month']],[course]]);
      } else {
        window.ADDED_COURSES[index][1].push(course);
      }
    },
    delSectionToWindow: function(id) {
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        for (var p = 0; p < window.ADDED_COURSES[i][1].length; p++) {
          var compID = window.ADDED_COURSES[i][1][p];
          if(id == compID['id']) {
            window.ADDED_COURSES[i][1].splice(p, 1);
          }
        }
      }
    },
    swapSectionToWindow: function(id1, id2) {
      DCS.course.delSectionToWindow(id1);
      DCS.course.addSectionToWindow(id2);
    },
    addCourseBtn: function(id, target) {
      DCS.common.addCourse(id, "");
      DCS.course.addBtnClicked(target);
      DCS.course.addSectionToWindow(id);
      var container = DCS.course.determineTermContainerGivenID(id);
      DCS.course.addSectionToDropDown(id, "", container);
    },
    delCourseBtn: function(id, target) {
      DCS.common.delCourse(id, "");
      DCS.course.delBtnClicked(target);
      DCS.course.deleteSectionToDropDown(id);
      DCS.course.delSectionToWindow(id);
    },
    swapCourseBtn: function(id, id2, target) {
      DCS.common.delCourse(id, "");
      DCS.course.delBtnClicked(target);
      DCS.common.addCourse(id2, "");
      DCS.course.addBtnClicked(target);
      DCS.course.swapSectionToDropDown(id, id2);
      DCS.course.swapSectionToWindow(id, id2);
    },
    addBtnClicked: function(target) {
      DCS.course.generateDelBtn(target.getAttribute("courseID"));
    },
    delBtnClicked: function(target) {
      DCS.course.generateAddBtn(target.getAttribute("courseID"));
    },
    generateDelBtn: function(id) {
      var container = document.getElementById('sectionList');
      var btns = container.getElementsByClassName("btnContainer");
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].getElementsByClassName("courseBtn")[0];
        if(btn.getAttribute("courseID") === id) {
          btn.id = "delBtn";
          btn.textContent = "Delete";
        } else {
          btn.id = "swapBtn";
          btn.textContent = "Swap";
        }
      }
    },
    generateArrayOfAddBtns: function(arr) {
      for (var i = 0; i < arr.length; i++) {
        var btn = arr[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        btn.id = "addBtn";
        btn.textContent = "Add";
        if(!isEvent) {
          DCS.course.setIndividualListener(btn);
        }
      }
    },
    generateAddBtn: function(id) {
      var container = document.getElementById('sectionList');
      var btns = container.getElementsByClassName("btnContainer");
      DCS.course.generateArrayOfAddBtns(btns);
    },
    generateSwapButtons: function(indexToAvoid, btns) {
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        if(i != indexToAvoid) {
          btn.id = "swapBtn";
          btn.textContent = "Swap";
          if(!isEvent) {
            DCS.course.setIndividualListener(btn);
          }
        }
      }
    },
    generateButtons: function(id) {
      var containerBox = document.getElementById('sectionList');
      var btns = containerBox.getElementsByClassName("btnContainer");
      var containsClass = false;
      var indexToAvoid = 0;
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].getElementsByClassName("courseBtn")[0];
        if(btn.getAttribute("courseID") === id) {
          btn.id = "delBtn";
          btn.textContent = "Delete";
          containsClass = true;
          indexToAvoid = i;
        }
      }
      if(containsClass) {
        DCS.course.generateSwapButtons(indexToAvoid, btns);
      } else {
        DCS.course.generateArrayOfAddBtns(btns);
      }
    },
    hasCourseType: function(id) {
      var courseInQuestion = DCS.course.fetchSectionByID(parseInt(id));
      if(courseInQuestion) {
        var typeQuestion = courseInQuestion['subject'];
        var numberQuestion = courseInQuestion['number'];
        var monthQuestion = courseInQuestion['term_month'];
        var yearQuestion = courseInQuestion['term_year'];
        var courses = window.ADDED_COURSES;
        for (var i = 0; i < courses.length; i++) {
          for (var p = 0; p < courses[i][1].length; p++) {
            var course = courses[i][1][p];
            var type = course['subject'];
            var number = course['number'];
            var month = course['term_month'];
            var year = course['term_year'];
            if((typeQuestion === type) && (numberQuestion == number)
              && (monthQuestion == month) && (yearQuestion == year)) {
              return (true);
            }
          }
        }
      }
      return (false);
    },
    hasCourse: function(id) {
      var courses = window.ADDED_COURSES;
      for (var i = 0; i < courses.length; i++) {
        for (var p = 0; p < courses[i][1].length; p++) {
          var course = courses[i][1][p];
          if(course['id'] == parseInt(id)) {
            return (true);
          }
        }
      }
      return (false);
    },
    passIDsToGenerate: function() {
      var container = document.getElementById('sectionList');
      var containerChildren = container.getElementsByClassName("sectionContainer");
      var flag = false;
      var indexToAvoid = null;
      for (var i = 0; i < containerChildren.length; i++) {
        var btn = containerChildren[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        var id = btn.getAttribute("courseID");
        if(DCS.course.hasCourseType(id)) {
          if(DCS.course.hasCourse(id)) {
            btn.id = "delBtn";
            btn.textContent = "Delete";
            indexToAvoid = i;
          }
          flag = true;
        }
        if(!isEvent) {
          DCS.course.setIndividualListener(btn);
        }
      }
      if(!flag) {
        DCS.course.generateArrayOfAddBtns(containerChildren);
      } else {
        DCS.course.generateSwapButtons(indexToAvoid, containerChildren);
      }
    },
    clearAllClasses: function() {
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        var cont = window.ADDED_COURSES[i];
        for (var p = 0; p < cont[1].length; p++) {
          DCS.common.delCourse(cont[1][p]['id']);
        }
      }
    },
    checkIfUser: function () {
      if(typeof(window.USER_META) === 'undefined') {
        this.generateSignUp();
      } else {
        this.passIDsToGenerate();
      }
    },
    generateSignUp: function () {
      var container = document.getElementById('sectionList');
      var containerChildren = container.getElementsByClassName("sectionContainer");
      for (var i = 0; i < containerChildren.length; i++) {
        var btn = containerChildren[i].getElementsByClassName("courseBtn")[0];
        btn.className += " signUpBtn";
        btn.textContent = "Sign up to save";
        btn.addEventListener("click", function(){
          window.location.href = '/signup';
        });
      }
    },
    initSectionModal: function() {
      this.sectionModalParameters = {};
      this.showSections();
      this.listenForInstructorChange();
      this.listenForSortChange();
    },
    _init: function() {
      this.initSectionModal();

      this.loadCourseProgression();
      this.ENROLLMENT_NUM_TICKS = 10;
      this.setupEnrollment();
      this.initialpopulateTeacher();
      var resetButton = document.getElementById('resetButton');
      if($("#instructor_analytics").css('display') != 'none') {
        this.populateTeacher();
      }
      this.patch_css();
      this.setupQuestions();
      this.setupVotes();
    },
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
    },
  }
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
    toggleTabs: function() {
      $('#IDstudentsTab').toggleClass('onSelect offSelect');
      $('#IDteachersTab').toggleClass('onSelect offSelect');
      $('.student').toggleClass('dplyes dplno');
      $('.teacher').toggleClass('dplyes dplno');
    },
    roleListener: function() {
      $('#IDstudentsTab').click(function(){
        if(document.getElementById('IDstudentsTab').className.indexOf('onSelect') != -1)  {
          // Don't do anything if students is already selected
          return;
        }
        this.toggleTabs();
        $('#userRole').val('student');
      }.bind(this));

      $('#IDteachersTab').click(function(){
        if(document.getElementById('IDteachersTab').className.indexOf('onSelect') != -1)  {
          // Don't do anything if students is already selected
          return;
        }
        this.toggleTabs();
        $('#userRole').val('employee');
      }.bind(this));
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
      var sectionsByTerm = _.find(window.ADDED_COURSES_BY_TERM, function(courses_by_term) {
        return courses_by_term[0] == term_code;
      });
      if(!sectionsByTerm) {
        return;
      }
      DCS.schedule.added_sections = sectionsByTerm[1]; // 1th element is list of sections, 0th is term
    },
    groupSectionMeetingsByDay: function() {
      var meetingsList = [];
      // should be called after setupSchedule to have DCS.schedule.added_sections populated
      DCS.schedule.added_sections.forEach(function(section) {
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

      for (var day in meetingsByDay) {
        meetingsByDay[day] = _.sortBy(meetingsByDay[day], 'start_time_minutes');
      }
      return (meetingsByDay);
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
            'section': DCS.schedule.added_sections[i]['section'],
            'id': DCS.schedule.added_sections[i]['id']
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
    appendEvents: function(day, meetings) {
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
        var course = DCS.schedule.findCourseForMeeting(meeting);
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
    },
    initTotalClassesAndUnits: function (term, year) {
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
    },
    delEventFromSchedule: function () {
      var id = parseInt(this.getAttribute("courseID"));
      var events = document.getElementsByClassName("courseNode");
      var filtered = $(events).filter(function(elem) {
        return (parseInt(this.getAttribute("courseID")) == id);
      });
      for (var i = 0; i < filtered.length; i++) {
        $(filtered[i]).remove();
        DCS.schedule.updateCourseLengths(filtered[i].getAttribute("day"));
      }
      DCS.schedule.updateMetaData(id);
    },
    updateMetaData: function (id) {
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
    },
    updateCourseLengths: function (day) {
      var days = document.getElementsByClassName("dayNode");
      var chosenDay = $(days).filter(function () {
        return (this.getAttribute("day") === day);
      })
      var currentClassLength = parseInt(chosenDay[0].getElementsByClassName("classCount")[0].getAttribute("courses"));
      currentClassLength--;
      chosenDay[0].getElementsByClassName("classCount")[0].setAttribute("courses", currentClassLength);
      chosenDay[0].getElementsByClassName("classCount")[0].textContent = currentClassLength + "  classes";
      if (!currentClassLength) {
        $(chosenDay[0]).remove();
      }
    },
    generateScheduleDeletes: function () {
      var delContainers = document.getElementsByClassName("delAction");
      for (var i = 0; i < delContainers.length; i++) {
        var delBtn = delContainers[i].getElementsByClassName("delBtn")[0];
        delBtn.addEventListener("click", DCS.schedule.delEventFromSchedule);
      }
    },
    /*  COME HERE  */
    _init: function() {
      this.initTotalClassesAndUnits(window.TERM[1], window.TERM[0]);
      this.PERIOD_MINUTES = window.PERIOD_MINUTES;
      this.added_sections = [];
      this.setupScheduleForTerm(window.TERM);
      var sectionsByDay = this.groupSectionMeetingsByDay();
      if(sectionsByDay)
        this.sortAndAppendCalendar(sectionsByDay);
      this.generateScheduleDeletes();

    }
  },
  profile: {
    initQuestionCards: function () {
      var questionSet = document.getElementsByClassName("questionCard");
      if(!questionSet.length) {
        document.getElementsByClassName("questionsAllAnswered")[0].style.display = "block";
      }
      for (var i = 0; i < questionSet.length; i++) {
        var specQuestion = questionSet[i];
        specQuestion.getElementsByClassName("questionSend")[0].addEventListener("click", function () {
          DCS.profile.submitQuestion(this);
        }, false);
      }
    },
    submitQuestion: function(q) {
      var qID = q.getAttribute("cardID");
      var arrOfElems = Array.prototype.slice.call(document.getElementsByClassName("questionCard"));
      var inputText = arrOfElems.filter(function (ele) {
        return (ele.getAttribute("cardID") === qID);
      })[0];
      var text = inputText.getElementsByClassName("questionResponseText")[0].value;
      var form_data = new FormData();
      form_data.append('question_id', parseInt(qID));
      form_data.append('answer', text);
      form_data.append('user_id', window.USER_META['id']);
      DCS.common.postFormData(DCS.common.API.addAnswer, form_data);
      $(inputText).remove();
      var currentCount = parseInt(document.getElementsByClassName("totalQuestions")[0].textContent);
      currentCount--;
      document.getElementsByClassName("totalQuestions")[0].textContent = currentCount + " unanswered questions";
      if (!currentCount) {
        document.getElementsByClassName("questionsAllAnswered")[0].style.display = "none";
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
      for (var key in window.MAJOR_PROGRESS){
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
      this.initQuestionCards();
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
    var active_page = document.body.dataset.page;
    DCS.course.onLoadDropdown();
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
  $(document).ready(DCS.start.bind(DCS));
}
else {
  window.onload = DCS.start.bind(DCS);
}
