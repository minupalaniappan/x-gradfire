import * as common from 'common'

var sectionModalParameters = {};
   var errors = {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
    };
var qaBoxWithQuestionId = function(questionId) {
      return Array.prototype.slice.call(document.getElementsByClassName('qabox')).filter(
        function(qaBox) {
          return qaBox.dataset.questionId == questionId;
        })[0];
    };
var qaResponseWithAnswerId = function(answerId) {
      return Array.prototype.slice.call(document.getElementsByClassName('qaResponse')).filter(
        function(qaResp) {
          return qaResp.dataset.answerId == answerId;
        })[0];
    };
var addVote = function(typeVoted, votedId) {
      var form_data = new FormData();
      form_data.append('item_id', votedId);
      form_data.append('type', typeVoted);
      common.postFormData(common.API.upvote, form_data);
    };
var addQuestionVote = function(upvoteLink) {
      upvoteLink.addEventListener("click", function() {
        if(className.split(' ').indexOf('upvoted') == -1) { // if not upvoted
          addVote('question', $(upvoteLink).closest('.qabox').data("question-id"));
          var votes = upvoteLink.parentNode.getElementsByClassName('votes')[0];
          votes.childNodes[0].innerHTML = parseInt(votes.childNodes[0].innerHTML) + 1;
          className += ' upvoted';
        }
      });
    };
var addEndorsementIfNotStudent = function(qaResponse) {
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
    };
var addResponseVote = function(upvoteLink) {
      upvoteLink.addEventListener("click", function() {
        if(className.split(' ').indexOf('upvoted') == -1) {
          var answer = $(upvoteLink).closest('.qaResponse');
          addVote('answer', answer.data("answer-id"));
          addEndorsementIfNotStudent(answer);
          var votes = answer.get(0).getElementsByClassName('votesCount')[0];
          votes.innerHTML = parseInt(votes.innerHTML) + 1;
          className += ' upvoted';
        }
      });
    };
var delQuestionCallback = function(questionId) {
      var qaBox = qaBoxWithQuestionId(questionId);
      qaBox.remove();
    };
var delAnswerCallback = function(answerId) {
      var qaResponse = qaResponseWithAnswerId(answerId);
      qaResponse.remove();
    };
var delQuestion = function(e) {
      var deleteEle = e.target;
      var question_id = $(deleteEle).closest('.qabox').data('question-id');
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      common.postFormData(common.API.delQuestion, form_data,
        delQuestionCallback.bind(this, question_id));
      var wholeQuestionContainer = document.getElementById('discourseWrapper');
      if(!wholeQuestionContainer.getElementsByClassName('qaBox').length) {
        if (document.getElementsByClassName('chatdialogue')[0]) {
          document.getElementsByClassName('chatdialogue')[0].style.display = "table";
        }
      }
    };
var delAnswer = function(e) {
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
      common.postFormData(common.API.delAnswer, form_data,
        delAnswerCallback.bind(this, answer_id));
    };
var addQuestion = function(e) {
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
        common.postFormData(common.API.addQuestion, form_data,
          addQuestionCallback.bind(this, form_data));
    };
var addAnswer = function(e) {
      var addEle = e.target;
      var answ = '';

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
      common.postFormData(common.API.addAnswer, form_data,
      addAnswerCallback.bind(this, form_data));
    };
var createErrorText = function(error) {
      var errorText = document.createElement('p');
      if(errors[error]) {
        errorText.innerHTML = errors[error];
      }
      else {
        errorText.innerHTML = error;
      }

      errorText.className = 'text-medium';

      return errorText;
    };
var clearResponseBoxes = function() {
      Array.prototype.slice.call(document.getElementsByClassName('responseBox')).forEach(
          function(box) {
            box.value = '';
      });
    };
var addQuestionCallback = function(form_data, json) {
      var resp = JSON.parse(json)
      if('error' in resp) {
        var localResponseContainer = document.getElementById('askContainer');
        var errorTextEle = createErrorText(resp['error']);
        $(localResponseContainer).prepend(errorTextEle);
      }
      else {
        addQuestionToDOM(form_data, resp['question_id']);
        clearResponseBoxes();
      }
    };
var addAnswerCallback = function(form_data, json) {
      var resp = JSON.parse(json)
      if('error' in resp) {
        var qaBox = qaBoxWithQuestionId(form_data.get('question_id'));
        var errorTextEle = createErrorText(resp['error']);
        var localResponseContainer = qaBox.getElementsByClassName('responseContainer')[0];
        $(localResponseContainer).prepend(errorTextEle);
      }
      else {
        addAnswerToDOM(form_data, resp['answer_id']);
        clearResponseBoxes();
      }
    };
var addQuestionToDOM = function(question, question_id) {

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

      qaBox.getElementsByClassName('time')[0].textContent = prettyDateAndTime();
      qaBox.getElementsByClassName('questionText')[0].textContent = 'Q: ' + question_content;

      var clickableVote = qaBox.getElementsByClassName('questionUpvote')[0];
      addQuestionVote(clickableVote);

      qaBox.getElementsByClassName('defResponseBox')[0].style.display = 'table-cell';
      document.getElementById('discourseWrapper').appendChild(qaBox);
      setupVotes();
      bindAddAnswer();
      bindDelete();
    };
var prettyDateAndTime = function() {
      var now = new Date();
      return [(now.getMonth() + 1), now.getDate(), now.getFullYear()].join('/');
    };
var addAnswerToDOM = function(answer, answerId) {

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

      answerBox.getElementsByClassName('time')[0].textContent = prettyDateAndTime();
      answerBox.getElementsByClassName('questionText')[0].textContent = 'A: ' + answerContent;

      var clickableVote = answerBox.getElementsByClassName('responseUpvote')[0];
      addQuestionVote(clickableVote);

      var qaBox = qaBoxWithQuestionId(question_id);
      var parent = qaBox.getElementsByClassName('responseWrapperOut')[0];
      $(parent).prepend(answerBox);

      setupVotes();
      bindDelete();
    };
var calculateCourseProgression = function() {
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
    };
var loadCourseProgression = function () {
      var resultData = calculateCourseProgression();
      for (var i = 0; i < resultData.length; i++) {
        buildProgressPie(resultData[i]);
      }
    };
var buildProgressPie = function (obj) {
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
    };
var onInstructorChange = function() {
      $("#section_list li").each(function() {
          $(this).remove();
      });
    };
var initialpopulateTeacher = function() {
      $("#section_instructor_select").change(onInstructorChange.bind(this));
      $("#select_teacher_per_term_data").change(populateTeacher.bind(this));
      $("#per_term_data").change(populateTerm.bind(this));
      var instructors = window.COURSE['grades'].map(function(grade) {
        return grade['instructor'];
      });
      var instructorsDeDuped = _.uniq(instructors);
      instructorsDeDuped.forEach(function(teacher) {
        $('#select_teacher_per_term_data').append($("<option></option>").attr("value", teacher).text(teacher));
      });
    };
var populateTeacher = function() {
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
                populateTerm();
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
    };
var populateTerm = function() {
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
      loadGraph();
    };
var showStatsOnGradeChart = function(instructorGradeStats) {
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
    };
     var loadGraph = function() {
        $('#display_grade_spread').remove();
        $('#appendGrades').append('<canvas id="display_grade_spread" style = "height: auto; width: 100%"></canvas>');
        var instructor = $("#select_teacher_per_term_data option:selected").text();
        var term_spec = $("select[name='fetch_per_term_data']").find('option:selected');
        var term_month = term_spec.val();
        var term_year = term_spec.text().substring(term_spec.text().length-4, term_spec.text().length);
        var instructorGradeStats = window.COURSE['grades'].filter(function(grade) {
          return grade['instructor'] == instructor && grade['term_year'] == term_year && grade['term_month'] == term_month;
        })[0];

        showStatsOnGradeChart(instructorGradeStats);
    };
var dataForEnrollmentChart = function(enrollment_samples, maxEnrollment) {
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
    };
    var ENROLLMENT_DATASET_INDICES = {
      liveEnrolled: 0,
      liveMax: 1,
      liveWaitlist: 2,
      historicalEnrolled: 3,
      historicalMax: 4,
      historicalWaitlist: 5,
      historicalDays: 6
    };
var setupEnrollment = function() {
      var enrollment_samples = window.COURSE['live_enrollment'];
      var live = dataForEnrollmentChart(enrollment_samples, window.COURSE['total_max_enrollment']);
      var historical = dataForEnrollmentChart(window.COURSE['historical_enrollment']['samples']);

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
              // Only show  legend for live datasets
              var liveDatasets = data['datasets'].slice(0, ENROLLMENT_DATASET_INDICES.liveWaitlist + 1);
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
            }
          },
          onClick:  function() {}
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
             title:function(tooltipItems, data) {
              return tooltipItems[0]['xLabel'] + ' days';
            },
           label: function(tooltipItems, data) {
                var datasetIndex = tooltipItems['datasetIndex'];
                return("Seats filled: " + data['datasets'][datasetIndex]['data'][tooltipItems['index']]);
            },
             footer: function(tooltipItems, data) {
              var sampleIndex = tooltipItems[0]['index'];
              var datasetIndex = tooltipItems[0]['datasetIndex'];
              if(datasetIndex < ENROLLMENT_DATASET_INDICES.historicalEnrolled) {
                datasetIndex = ENROLLMENT_DATASET_INDICES.liveWaitlist;
              }
              else {
                datasetIndex = ENROLLMENT_DATASET_INDICES.historicalWaitlist;
              }
              var waitlistSampleForTooltip = data['datasets'][datasetIndex]['data'][sampleIndex];
              var waitlist = 0;

              if(waitlistSampleForTooltip !== undefined) {
                // Waitlist samples are inflated to appear above enrollment; subtract enrolled to get true WL length
                var enrolledDatasetIdx = (datasetIndex == ENROLLMENT_DATASET_INDICES.liveWaitlist) ? ENROLLMENT_DATASET_INDICES.liveEnrolled : ENROLLMENT_DATASET_INDICES.historicalEnrolled;
                var enrolledSample = data['datasets'][enrolledDatasetIdx]['data'][sampleIndex];
                waitlist = waitlistSampleForTooltip - enrolledSample;
              }

              return("Waitlist: " + waitlist);

            }
          }
        }
      };
      var myLineChart = new Chart(ctx, {
          type: 'line',
          data: data,
          options: options
      });
    };
var patch_css = function() {
      $( "#course_sections .sec_ctr:nth-last-child(1)" ).css('border-bottom', 'none');
      if(!(window.COURSE['sections'].length%2)) {
        $( "#course_sections .sec_ctr:nth-last-child(2)" ).css('border-bottom', 'none');
      }
    };
var bindAddAnswer = function() {
      Array.prototype.slice.call(document.getElementsByClassName('submitResponseToQuestion')).forEach(function(ele) {
        ele.removeEventListener('click', addAnswer);
        ele.addEventListener('click', addAnswer);
      });
    };
var bindDelete = function() {
      var _dcsScope = this;
      Array.prototype.slice.call(document.getElementsByClassName('deleteQuestion')).forEach(
        function(deleteEle) {
          deleteEle.addEventListener('click', delQuestion.bind(_dcsScope));
        });
      Array.prototype.slice.call(document.getElementsByClassName('deleteAnswer')).forEach(
        function(deleteEle) {
          deleteEle.addEventListener('click', delAnswer.bind(_dcsScope));
        });
    };
var setupQuestions = function() {
      var questionPrompt = document.getElementById('questionPrompt');
      if(!questionPrompt) {
        return;
      }
      questionPrompt.addEventListener("click", addQuestion.bind(this));
      bindAddAnswer();
      bindDelete();
    };
var setupVotes = function () {
      var allQuestions = document.getElementsByClassName('questionUpvote');
      var allAnswers = document.getElementsByClassName('responseUpvote');
      for (var i = 0; i < allQuestions.length; i++) {
        addQuestionVote(allQuestions[i]);
      }
      for (var i = 0; i < allAnswers.length; i++) {
        addResponseVote(allAnswers[i]);
      }
    };
var emptySectionClone = function() {
      var sectionContainers = document.getElementsByClassName('sectionContainer');
      sectionContainers = Array.prototype.slice.call(sectionContainers);
      var filteredToClone = sectionContainers.filter(function(container) { return container.className.split(' ').indexOf('clone') != -1; });
      return filteredToClone[0].cloneNode(true);
    };
var showSections = function() {
      /* organizes sections based on sectionModalParameters
        which supports the following keys:
        {
          teacher:
          sort:
          onlyWithSeats:
        }
      */

      var sections = window.COURSE['sections'];
      if('teacher' in sectionModalParameters) {
        var sections = sections.filter(function(section) {
          return section.instructor === sectionModalParameters['teacher'];
        });
      }

      if('onlyWithSeats' in sectionModalParameters) {
        var sections = filterOnlySeatsAvailable(sections);
      }

      var sort = sectionModalParameters['sort'] || 'seatsAvailable';
      sections = sortSections(sections, sort);

      var sectionListEle = document.getElementById('sectionList');
      sectionListEle.innerHTML = '';
      for (var i = 0; i < sections.length; i++) {
        var clonedSectionDiv = emptySectionClone();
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
      checkIfUser();
    };
var listenForInstructorChange = function() {
      var teacherList = document.getElementById('teachers');
      teacherList.addEventListener("change", function(option) {
        var teacherSelected = option.target.value;
        if(teacherSelected == 'All') {
          delete sectionModalParameters['teacher'];
        } else {
          sectionModalParameters['teacher'] = teacherSelected;
        }
        showSections();
      });
    };
var listenForSeatsAvailableFilterChange = function() {
      var availSeats = document.getElementById('chkOnlyWithSeats');
      availSeats.addEventListener("change", function(option) {
        var checked = option.target.checked;
        sectionModalParameters['onlyWithSeats'] = checked;
        showSections();
      });
    };
var initStateAvailable = function() {
      var checked = document.getElementById('chkOnlyWithSeats').checked;
      if(checked) {
        filterOnlySeatsAvailable();
      }
    };
var initSortAvailable = function() {
      var sort = document.getElementById("sorts").value;
      sortSections(sort);
    };
var listenForSortChange = function() {
      var sort = document.getElementById("sorts");
      sort.addEventListener("change", function(option) {
        var typeOfSort = option.target.value;
        sectionModalParameters['sort'] = typeOfSort;
        showSections();
      });
    };
var sortSections = function(sections, sortType) {
      if(sortType === 'seatsAvailable') {
        return sortBySeatsAvailable(sections);
      } else if (sortType == 'sectionNumber') {
        return sortBySectionNumber(sections);
      }
    };
var collectSectionContainersFromDOM = function() {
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
    };
var sortBySeatsAvailable = function(sections) {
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
    };
var sortBySectionNumber = function (sections) {
      return _.sortBy(sections, function(section) {
        return section['section'];
      });
    };
var filterOnlySeatsAvailable = function(sections) {
      return sections.filter(function(section) {
        return section['available_seats'] > 0;
      });
    };
var setIndividualListener = function(btnIndividual) {
      btnIndividual.addEventListener("click", function(option) {
        var target = option.target;
        var courseId = target.getAttribute("courseID");
        if(target.id == 'addBtn') {
            addCourseBtn(courseId, target);
        }
        else if(target.id == 'swapBtn') {
          var delBtnID = document.getElementById("delBtn").getAttribute("courseID");
          swapCourseBtn(delBtnID,courseId, target);
        }
        else if(target.id == 'delBtn') {
          delCourseBtn(courseId, target);
        }
      });
      btnIndividual.setAttribute("event", true);
    };
var addEventListenerToButtons = function () {
      var sectionList = document.getElementById('sectionList');
      var allCourseBtns = sectionList.getElementsByClassName('courseBtn');
      for (var i = 0; i < allCourseBtns.length; i++) {
        var btn = allCourseBtns[i];
        var isEvent = ("true" === btn.getAttribute("event"));
        if(!isEvent) {
          setIndividualListener(allCourseBtns[i]);
        }
      }
    };
var fetchSectionByID = function (id) {
        var sec  = window.COURSE['sections'].filter(function(section) {
            return section['id'] == id;
        })[0];
        return (sec);
    };
var fetchSectionByAddedCourseGivenID = function(id) {
      var courses = window.ADDED_COURSES;
      for (var i = 0; i < courses.length; i++) {
        for (var p = 0; p < courses[i][1].length; p++) {
          var course = courses[i][1][p];
          if(course['id'] == parseInt(id)) {
            return (course);
          }
        }
      }
    };
var findPosition = function(course) {
      var term_month = course['term_month'];
      var term_year = course['term_year'];
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        var termAndYear = window.ADDED_COURSES[i][0];
        if(termAndYear[0] == term_year && termAndYear[1] == term_month) {
          return (i);
        }
      }
    };
var fetchDropDown = function() {
      return (document.getElementById("schedule_dropdown").getElementsByClassName("wrapper-block")[0]);
    };
var determineTermContainerGivenID = function (id) {
      var course = fetchSectionByID(id);
      var termChildren = document.getElementsByClassName("termStyle");
      for (var i = 0; i < termChildren.length; i++) {
        termMonth = termChildren[i].getAttribute("termMonth");
        termYear = termChildren[i].getAttribute("termYear");
        if (course['term_month'] == parseInt(termMonth) && course['term_year'] == parseInt(termYear)) {
          return (termChildren[i]);
        }
      }
      var section = constructTermSection(course['term_month'], course['term_year']);
      var dropdown = fetchDropDown();
      dropdown.appendChild(section);
      return (section.getElementsByClassName("classWrapper")[0]);
    };
var constructTermSection = function (termMonth, year) {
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
    };
var addTermToDropDown = function (term, year, courseArray) {
      var dropdown = fetchDropDown();
      var termSection = constructTermSection(term, year);
      var termWrapper = termSection.getElementsByClassName("classWrapper")[0];
      for (var p = 0; p < courseArray.length; p++) {
        var course = courseArray[p];
        addSectionToDropDown("", course, termWrapper);
      }
      dropdown.appendChild(termSection);
    };
var addSectionToDropDown = function(id, courseObj, container) {
      var course;
      if (courseObj) {
        course = courseObj;
      } else {
        course = fetchSectionByID(id);
      }
      //var dropdown = fetchDropDown();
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
      cloneSection.getElementsByClassName("delBtn")[0].addEventListener("click", delById, true);
      cloneSection.style.display = "block";
      container.appendChild(cloneSection);
    };
var deleteSectionToDropDown = function(id) {
      var course = fetchSectionByAddedCourseGivenID(id);
      var courseCount = parseInt(document.getElementById("addedClassesCounter").textContent)
      courseCount--;
      document.getElementById("addedClassesCounter").textContent = courseCount;
      var dropdown = fetchDropDown();
      var courseContainers = dropdown.getElementsByClassName("dropDownCloneContainer");
      for (var i = 0; i < courseContainers.length; i++) {
        var id = courseContainers[i].getElementsByClassName("idContainer")[0].getAttribute("id");
        if (parseInt(course['id']) == parseInt(id)) {
          var $objectToRemove = $(courseContainers[i]);
          $objectToRemove.remove();
        }
      }
    };
var generateDropDownDeletes = function () {
      var delContainers = document.getElementsByClassName("delAction");
      for (var i = 0; i < delContainers.length; i++) {
        var delBtn = delContainers[i].getElementsByClassName("delBtn")[0];
        delBtn.addEventListener("click", delById, true);
      }
    };
var delById = function () {
      common.delCourse(parseInt(getAttribute("courseID")));
      deleteSectionToDropDown(getAttribute("courseID"));
      if (hasCourseType(getAttribute("courseID"))) {
        var container = document.getElementById('sectionList');
        var containerChildren = container.getElementsByClassName("sectionContainer");
        generateArrayOfAddBtns(containerChildren);
      }
      delTermSection(getAttribute("courseID"));
      delSectionToWindow(parseInt(getAttribute("courseID")));
    };
var onLoadDropdown = function() {
      var courses = window.ADDED_COURSES;
      for(var i = 0; i < courses.length; i++) {
        var year = courses[i][0][0];
        var term = courses[i][0][1];
        addTermToDropDown(term, year, courses[i][1]);
      }
      generateDropDownDeletes();
    };
var swapSectionToDropDown = function(id1, id2) {
      deleteSectionToDropDown(id1);
      var container = determineTermContainerGivenID(id2);
      addSectionToDropDown(id2, "", container);
    };
var delTermSection = function(id) {
      var course = fetchSectionByAddedCourseGivenID(id);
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
    };
var addSectionToWindow = function(id) {
      var course = fetchSectionByID(id);
      var index = findPosition(course);
      if(typeof(index) === 'undefined') {
        window.ADDED_COURSES.push([[course['term_year'], course['term_month']],[course]]);
      } else {
        window.ADDED_COURSES[index][1].push(course);
      }
    };
var delSectionToWindow = function(id) {
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        for (var p = 0; p < window.ADDED_COURSES[i][1].length; p++) {
          var compID = window.ADDED_COURSES[i][1][p];
          if(id == compID['id']) {
            window.ADDED_COURSES[i][1].splice(p, 1);
          }
        }
      }
    };
var swapSectionToWindow = function(id1, id2) {
      delSectionToWindow(id1);
      addSectionToWindow(id2);
    };
var addCourseBtn = function(id, target) {
      common.addCourse(id, "");
      addBtnClicked(target);
      addSectionToWindow(id);
      var container = determineTermContainerGivenID(id);
      addSectionToDropDown(id, "", container);
    };
var delCourseBtn = function(id, target) {
      common.delCourse(id, "");
      delBtnClicked(target);
      deleteSectionToDropDown(id);
      delSectionToWindow(id);
    };
var swapCourseBtn = function(id, id2, target) {
      common.delCourse(id, "");
      delBtnClicked(target);
      common.addCourse(id2, "");
      addBtnClicked(target);
      swapSectionToDropDown(id, id2);
      swapSectionToWindow(id, id2);
    };
var addBtnClicked = function(target) {
      generateDelBtn(target.getAttribute("courseID"));
    };
var delBtnClicked = function(target) {
      generateAddBtn(target.getAttribute("courseID"));
    };
var generateDelBtn = function(id) {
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
    };
var generateArrayOfAddBtns = function(arr) {
      for (var i = 0; i < arr.length; i++) {
        var btn = arr[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        btn.id = "addBtn";
        btn.textContent = "Add";
        if(!isEvent) {
          setIndividualListener(btn);
        }
      }
    };
var generateAddBtn = function(id) {
      var container = document.getElementById('sectionList');
      var btns = container.getElementsByClassName("btnContainer");
      generateArrayOfAddBtns(btns);
    };
var generateSwapButtons = function(indexToAvoid, btns) {
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        if(i != indexToAvoid) {
          btn.id = "swapBtn";
          btn.textContent = "Swap";
          if(!isEvent) {
            setIndividualListener(btn);
          }
        }
      }
    };
var generateButtons = function(id) {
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
        generateSwapButtons(indexToAvoid, btns);
      } else {
        generateArrayOfAddBtns(btns);
      }
    };
var hasCourseType = function(id) {
      var courseInQuestion = fetchSectionByID(parseInt(id));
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
    };
var hasCourse = function(id) {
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
    };
var passIDsToGenerate = function() {
      var container = document.getElementById('sectionList');
      var containerChildren = container.getElementsByClassName("sectionContainer");
      var flag = false;
      var indexToAvoid = null;
      for (var i = 0; i < containerChildren.length; i++) {
        var btn = containerChildren[i].getElementsByClassName("courseBtn")[0];
        var isEvent = ("true" === btn.getAttribute("event"));
        var id = btn.getAttribute("courseID");
        if(hasCourseType(id)) {
          if(hasCourse(id)) {
            btn.id = "delBtn";
            btn.textContent = "Delete";
            indexToAvoid = i;
          }
          flag = true;
        }
        if(!isEvent) {
          setIndividualListener(btn);
        }
      }
      if(!flag) {
        generateArrayOfAddBtns(containerChildren);
      } else {
        generateSwapButtons(indexToAvoid, containerChildren);
      }
    };
var clearAllClasses = function() {
      for (var i = 0; i < window.ADDED_COURSES.length; i++) {
        var cont = window.ADDED_COURSES[i];
        for (var p = 0; p < cont[1].length; p++) {
          common.delCourse(cont[1][p]['id']);
        }
      }
    };
var checkIfUser = function () {
      if(typeof(window.USER_META) === 'undefined') {
        generateSignUp();
      } else {
        passIDsToGenerate();
      }
    };
var generateSignUp = function () {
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
    };
var initSectionModal = function() {
      showSections();
      listenForInstructorChange();
      listenForSortChange();
    };
export function _init() {
      initSectionModal();

      loadCourseProgression();
      ENROLLMENT_NUM_TICKS = 10;
      setupEnrollment();
      initialpopulateTeacher();
      var resetButton = document.getElementById('resetButton');
      if($("#instructor_analytics").css('display') != 'none') {
        populateTeacher();
      }
      patch_css();
      setupQuestions();
      setupVotes();
    };

