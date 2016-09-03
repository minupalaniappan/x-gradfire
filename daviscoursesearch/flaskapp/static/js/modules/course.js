import * as common from 'common'
import * as update from 'update'
import * as graph from 'graph'
import * as infiniteload from 'infiniteload'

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

var QuestionPrompt = React.createClass({
  getInitialState: function () {
    return ({
      isShown: false,
      prompt: update.mapElementTextToState('prompt', false)
    })
  },
  toggleResponseBox: function () {
    this.setState({
      isShown: !this.state.isShown,
      prompt: update.mapElementTextToState('prompt', !this.state.isShown)
    });
  },
  addQuestion: function (response) {
    this.props.writeQuestion(response);
    this.setState({
      isShown: false,
      prompt: update.mapElementTextToState('prompt', false)
    });
  },
  render: function () {
    var questionResponseBox, askAQuestion;
    if (this.state.isShown)
      questionResponseBox = (<common.Response key={common.createReactRootIndex()} sendResponse={this.addQuestion}/>);
    if (!window.USER_META) {
      askAQuestion = (<a href = {'/signup'}><button className="btn btn-primary" type="button">{this.state.prompt}</button></a>)
    } else {
      askAQuestion = (<button className="btn btn-primary" type="button" onClick = {this.toggleResponseBox}>{this.state.prompt}</button>);
    }

    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">Questions</h3>
        </section>
        <div className="ask-question-wrapper">
            <span>Ask anything about this course.</span>
            { askAQuestion }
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
      questiondata: this.props.questions
    })
  },
  deleteQuestion: function (id) {
    this.setState({
      questiondata: update.deleteItem(this.state.questiondata, id)
    }, common.delQuestion(id));
  },
  sendQuestion: function (response) {
    common.addQuestion(response, (payload) => {
      var jsnpayload = JSON.parse(payload);
      var questionList = update.addItem(this.state.questiondata, jsnpayload);
      this.setState({
        questiondata: questionList
      });
    });
  },
  renderQuestions: function (questions) {
    return (<infiniteload.InfiniteList key={common.createReactRootIndex()} content={questions} type={'question'}/>);
  },
  render: function () {
    var elems, responseBox;
    responseBox = (<QuestionPrompt key={common.createReactRootIndex()} writeQuestion = {this.sendQuestion}/>)
    if (Array.isArray(this.state.questiondata))
      elems = (this.renderQuestions(this.state.questiondata));
    return (
      <div>
        { responseBox }
        <div className="questions-list">
          { elems }
        </div>
      </div>
    )
  }
 });


export var _init = function() {
  ENROLLMENT_NUM_TICKS = 10;
  setupEnrollment();
  var sections = JSON.parse(JSON.stringify(window.COURSE['sections']));
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
  var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
  term = term['term_month'] +"," + term['term_year'];
  ReactDOM.render(<SectionBody key={common.createReactRootIndex()} sections = {sections} />, document.getElementsByClassName("modal-body")[0]);
  ReactDOM.render(<QuestionBody questions={ window.COURSE['questions'] } key={common.createReactRootIndex()} />, document.getElementsByClassName("course-questions")[0]);
  ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>, document.getElementById('distribution'));

};
