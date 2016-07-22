import * as common from 'common'

var sectionModalParameters = {};
   var errors = {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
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

var onInstructorChange = function() {
  $("#section_list li").each(function() {
      $(this).remove();
  });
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

var FilterByTeacher = React.createClass({
  getInitialState: function () {
    return ({
      value: 'All'
    })
  },
  change: function(event){
    this.setState({value: event.target.value}, this.props.filterByTeacher(event.target.value));
  },
  render: function () {
    var optionsdata = this.props.options;
    var optionelems = optionsdata.map(function(obj, idx) {
      return (<option key={common.createReactRootIndex()}>{ obj['name'] }</option>)
    });
    return (
      <div className="filter form-group">
          <label>Filter by professor</label>
          <div className="dropdown-wrapper">
              <div className="dropdown-select">
                  <div className="dropdown-select-text dropdown-small">
                      <span className="dropdown-select-value">{this.state.value}</span><i className="dropdown-select-arrow fa fa-chevron-down"></i>
                  </div>
                  <select id="teachers" onChange={this.change} value={this.state.value}>
                      <option value = "All">{"All"}</option>
                      { optionelems }
                  </select>
              </div>
          </div>
      </div>
    )
  }
});

var SortBy = React.createClass({
  getInitialState: function () {
    return ({
      value: 'Seats Available'
    })
  },
  change: function(event){
    this.setState({value: event.target.value}, this.props.sortPreference(event.target.value));
  },
  render: function () {
    return (
      <div className="filter form-group">
          <label>Sort</label>
          <div className="dropdown-wrapper">
              <div className="dropdown-select">
                  <div className="dropdown-select-text dropdown-small">
                      <span className="dropdown-select-value">{this.state.value}</span><i className="dropdown-select-arrow fa fa-chevron-down"></i>
                  </div>
                  <select id="sorts" onChange={this.change} value={this.state.value}>
                      <option value = "Seats Available">Seats Available</option>
                      <option value = "Section Number">Section Number</option>
                  </select>
              </div>
          </div>
      </div>
    )
  }
});

var SectionBody = React.createClass({
  getInitialState: function() {
    return {
      sections: this.props.sections,
    };
  },
  changeToSwap: function () {
    for (var key in this.refs) {
      if (this.refs[key].state.action === 'add') {
        this.refs[key].setState({
          action: 'swap'
        });
      }
    }
  },
  changeToAdd: function () {
    for (var key in this.refs) {
      this.refs[key].setState({
        action: 'add'
      });
    }
  },
  findDelete: function () {
    for (var key in this.refs) {
      if (this.refs[key].state.action === 'delete') {
        return(this.refs[key]);
      }
    }
  },
  addCourse: function (obj) {
    common.addCourse(obj.props.id);
    obj.setState({action: 'delete'}, this.changeToSwap());
  },
  delCourse: function (obj) {
    common.delCourse(obj.props.id);
    this.changeToAdd();
  },
  swapCourse: function (obj) {
    var toBeDeleted = this.findDelete();
    toBeDeleted.setState({action: 'swap'}, this.addCourse(obj));
  },
  commitAction: function (id) {
    var obj = this.refs[id];
    switch(obj.state.action) {
      case 'add':
        this.addCourse(obj);
        break;
      case 'delete':
        this.delCourse(obj);
        break;
      case 'swap':
        this.swapCourse(obj);
        break;
      default:
        break;
    }
  },
  showAll: function() {
    for (var key in this.refs) {
      this.refs[key].setState({
        isShown: true
      });
    }
  },
  showForThisTeacher: function (teacher) {
    this.showAll();
    for (var key in this.refs) {
      if (this.refs[key].props.instructor !== teacher) {
        this.refs[key].setState({
          isShown: false
        });
      }
    }
  },
  filterTeacher: function(teacher) {
    if (teacher === 'All')
      this.showAll();
    else
      this.showForThisTeacher(teacher);
  },
  sortPreference: function(pref) {
    switch (pref) {
      case 'Seats Available':
        this.sortBySeatsAvailable();
        break;
      case 'Section Number':
        this.sortBySectionNumber();
        break;
      default:
        break;
    }
  },
  sortBySeatsAvailable: function () {
    //console.log("sortBySeatsAvailable");
    var sections = this.state.sections;
    // Partition sections
     var sectionsPartitionedBySeatsAvailable = _.partition(sections,
       function(section) {
         return section['available_seats'] == 0;
     });
     var sectionsWithoutSeatsAvailable = sectionsPartitionedBySeatsAvailable[0];
     var sectionsWithSeatsAvailable = sectionsPartitionedBySeatsAvailable[1];
     // Sort
     sectionsWithSeatsAvailable = _.sortBy(sectionsWithSeatsAvailable,
       function(section) {
         return section['available_seats'];
     });
     sectionsWithoutSeatsAvailable = _.sortBy(sectionsWithoutSeatsAvailable,
       function(section) {
         return section['waitlist_length'];
     });
     this.setState({sections :
       sectionsWithSeatsAvailable.concat(sectionsWithoutSeatsAvailable)
     });
  },
  sortBySectionNumber: function () {
    //console.log("sortBySectionNumber");
    var sections = this.state.sections;
    sections = _.sortBy(sections, function(section) {
      return section['section'];
    });
    this.setState({ sections : sections });
  },
  render: function () {
    var subject = this.props.subject;
    var number = this.props.number;
    var term = this.props.term_month;
    var year = this.props.term_year;
    var sectionsList = [];
    var filterprops = {
      options: this.props.instructors,
      filterByTeacher: this.filterTeacher
    }
    var sortprops = {
      sortPreference: this.sortPreference
    }
    var filterBy = <FilterByTeacher key={common.createReactRootIndex()} {...filterprops}/>
    var sort = <SortBy {...sortprops}/>
    var handler = this.commitAction;
    this.state.sections.forEach(function(course) {
      var sectionprops = {
        section: course.section,
        instructor: course.instructor,
        availableseats: course.available_seats,
        totalseats: course.max_enrollment,
        waitlist: course.waitlist_length,
        crn: course.crn,
        meetings: course.meetings_sorted_time,
        onAction: handler,
        id: course.id,
        subject: subject,
        number: number,
        term: term,
        year: year
      }
      sectionsList.push(<Section key={common.createReactRootIndex()} ref = {course.id} {...sectionprops} />)
    });

    return (
      <div>
        <div className = "filters">
          { filterBy }
          { sort }
        </div>
        <div id = "sectionList">
          { sectionsList }
        </div>
      </div>
    )
  }
});

var Section = React.createClass({
  determineState: function (props) {
    if (!window.ADDED_COURSES.length)
      return ("add");
    var termCourses = window.ADDED_COURSES.filter(function (val) {
      return ((props.term === val[0][1] && props.year === val[0][0]));
    });
    if (!termCourses.length)
      return ("add");
    var courseWithSameSubjectAndNumber = termCourses[0][1].filter(function (val) {
      return ((props.subject === val['subject'] && props.number === val['number']))
    });
    if (!courseWithSameSubjectAndNumber.length)
      return ("add");
    else if (props.id === courseWithSameSubjectAndNumber[0]['id'])
      return ("delete");
    return ("swap");
  },
  getInitialState: function () {
    return({
      action: this.determineState(this.props),
      isShown: true
    })
  },
  handleChange: function() {
    var id = this.props.id;
    this.props.onAction(id);
  },
  render: function () {
    let displayNone = {
      display: 'none'
    }
    let displayBlock = {
      display: 'block'
    }
    var meetings = this.props.meetings;
    var meetingElems = meetings.map(function(obj, idx) {
      var props = {
        type: obj['prettyType'],
        location: obj['location'],
        start: obj['start_time'],
        end: obj['end_time'],
        days: obj['days']
      }
      // construct each meeting with the props given above
      return (<SectionMeetings key={common.createReactRootIndex()} {...props} />);
    });
    return (
      <div className="course-section" style={(!this.state.isShown) ? displayNone : displayBlock}>
        <div className="course-section-inner metaData">
            <h4 className="courseNum">{ this.props.section }</h4>
            <div className="section-info tableMeta">
                <span className="instructor">Instructor: <strong>{ this.props.instructor }</strong></span><span className="dot"></span>
                <span className="seats">Seats: <strong>{ this.props.availableseats } of { this.props.totalseats }</strong></span><span className="dot"></span>
                <span className="waitlist">Waitlist: <strong>{ this.props.waitlist }</strong></span><span className="dot"></span>
                <span className="crn">CRN: <strong>{ this.props.crn }</strong></span>
            </div>
        </div>
        <button className="btn btn-small btn-dark-blue action" onClick={this.handleChange}>{this.state.action}</button>
        <div className="meeting-types meetingWrapper">
          { meetingElems }
        </div>
      </div>
    )
  }
});

var SectionMeetings = React.createClass({
  render: function () {
    return (
      <div className="meeting meetingContainer">
        <h5 className="type">{ this.props.type }</h5>
        <p className="location">{ this.props.location }</p>
        <div className="timeAndDay">
          <p className="timeSpan">{ this.props.start } to { this.props.end }</p>
          <p className="days">{ this.props.days }</p>
        </div>
      </div>
    )
  }
});

var QuestionPrompt = React.createClass({
  getInitialState: function () {
    return ({
      prompt: this.determineUser()
    })
  },
  determineUser: function () {
    if (window.USER_META) {
      return ("ASK A QUESTION")
    } else {
      return ("Sign up to ask a question");
    }
  },
  toggleAskAndClose: function (currentState) {
    if (currentState)
<<<<<<< Updated upstream
      return ("Close")

    this.refs['addQuestionToRepository'].setState({
      response: ''
    }, function () {

    });

    return ("Ask")
=======
      return ("CANCEL")
    return ("ASK A QUESTION")
>>>>>>> Stashed changes
  },
  toggleResponseBox: function () {
    questionResponseBoxState = this.refs['addQuestionToRepository'];
    var currentStateOfResponse = questionResponseBoxState.state.isShown;
    questionResponseBoxState.setState({
      isShown: !currentStateOfResponse,
    });
    this.setState({
      prompt: this.toggleAskAndClose(!currentStateOfResponse)
    })
  },
  render: function () {
    var responseBoxProps = {
      id: this.props.id,
      sendResponse: this.props.addQuestionToRepository
    }

    var questionResponseBox = (<common.Response ref = {'addQuestionToRepository'} {...responseBoxProps}/>);

    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">Questions</h3>
        </section>
        <div className="ask-question-wrapper">
            <span>Ask anything about this course.</span>
            <button className="btn btn-primary" type="button" onClick = {this.toggleResponseBox}>{this.state.prompt}</button>
        </div>
        <div className="ask-question">
          { questionResponseBox }
        </div>
      </div>
    )
  }
});

var QuestionBody = React.createClass({
  getInitialState: function () {
    return ({
      questions: null
    })
  },
  componentWillMount: function () {
    var reactquestions = this.renderQuestions(window.COURSE['questions']);
    this.setState({
      questions: reactquestions
    });
  },
  renderQuestions: function (data) {
    questions = [];
    data.forEach(function (val) {
      var qProps = {
        subject: val['subject'],
        number: val['number'],
        votes: val['votes'],
        timestamp: val['timestamp'],
        userAnswered: val['user_answered'],
        hasSkip: false,
        id: val['id'],
        userid: val['user_id'],
        answers: val['answers'],
        question: val['question'],
        url: val['url'],
        addToDOM: true
      }
      questions.push(<common.Question key={common.createReactRootIndex()} {...qProps}/>)
    });
    return (questions);
  },
  addQuestionToList: function () {
    var questionPrompt = this.refs['questionPrompt'];
    var responseBox = questionPrompt.refs['addQuestionToRepository'];
    var questionContent = responseBox.state.response;

    var addedQuestionProps = {
      subject: window.COURSE['subject'],
      number: window.COURSE['number'],
      votes: 0,
      timestamp: common.prettyDateAndTime(),
      userAnswered: false,
      hasSkip: false,
      id: 666,
      userid: window.USER_META['id'],
      answers: 0,
      question: questionContent,
      url: "",
      addToDOM: true
    }

    var currentQuestionList = this.state.questions;
    currentQuestionList.unshift(<common.Question {...addedQuestionProps}/>);
    this.setState({
      questions: currentQuestionList
    });

    var QuestionBox = this.refs['questionPrompt'];

    QuestionBox.setState({
      prompt: 'Ask'
    });

    QuestionBox.refs['addQuestionToRepository'].setState({
      isShown: false
    });


  },
  render: function () {

    var questionPromptProps = {
      id: 666,
      addQuestionToRepository: this.addQuestionToList
    }
    var courseQuestionPrompt = (<QuestionPrompt ref = {'questionPrompt'} {...questionPromptProps}/>);

    return (
      <div>
        { courseQuestionPrompt }
        <div className="questions-list">
          { this.state.questions }
        </div>
      </div>
    )
  }
 });


export var _init = function() {
  ENROLLMENT_NUM_TICKS = 10;
  //setupEnrollment();
  initialpopulateTeacher();
  var resetButton = document.getElementById('resetButton');
  if($("#instructor_analytics").css('display') != 'none') {
    populateTeacher();
  }
  var sections = window.COURSE['sections'];
  var subject = window.COURSE['subject'];
  var number = window.COURSE['number'];
  var term = window.COURSE['term_month'];
  var year = window.COURSE['term_year'];
  var instructors =  window.COURSE['instructors'];
  var modalProps = {
    sections : sections,
    subject: subject,
    number: number,
    term: term,
    year: year,
    instructors:instructors
  }
  ReactDOM.render(<SectionBody key={common.createReactRootIndex()} {...modalProps} />, document.getElementsByClassName("modal-body")[0]);
  ReactDOM.render(<QuestionBody key={common.createReactRootIndex()} />, document.getElementsByClassName("course-questions")[0])
};
