import * as common from 'common'

var Term = React.createClass({
  /*
    The term represents all the days that are included in the term.
  */
  getInitialState: function () {
    return ({
      isShown: true
    })
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    let displayBlock = {
      display: 'none'
    };
    var termdata = this.props.days;
    // Construct each day included in the term
    var days =  termdata.map(function(obj,idx) {
      var dayProps = {
        day: idx,
        meetings: obj,
        term: this.props.term
      }
      return (<Day {...dayProps} />)
    })
    return (
      //If we want to show this term, we show it.
      <div style={(this.state.isShown) ? displayNone : displayBlock}>
        { days }
      </div>
    )
  }
});

var Day = React.createClass({
  /* The day includes all Meetings for that day. This is the second
  level of the tree */
  render: function () {
    var meetingsdata = this.props.meetings;
    var meetings = meetingsdata.map(function(obj, idx) {
      var meetingProps = {
        className: this.props.className,
        session: obj['prettyType'],
        classroom: obj['location'],
        time: obj['start_time'] + " " + obj['end_time'],
        term: this.props.term,
        id: this.props.id
      }
      // construct each meeting with the props given above
      return (<Meeting {...meetingProps} />);
    });
    // return the day and all the course children underneath it
    return (
      <div>
        <h4>{this.props.day}</h4>
        <ul className="courses-list">
          { meetings }
        </ul>
      </div>
    )
  }
});

var Meeting = React.createClass({
  /* lowest level of the schedule chain.
  Here we include the meta data for each meeting */
  getInitialState: function() {
    return ({
      isDeleted: false //currently not deleted
    });
  },
  onDeleteCourse: function () { //we will delete all meetings under that type of class
    common.delCourse(this.props.id)
    this.setState({
      isDeleted: true
    });
    var currentMeeting = {
      'className': this.props.className,
      'term': this.props.term
    }
    var meetings = document.getElementsByClassName("course");
    meetings.forEach(function (value) { //determine if a given meeting is the same course
      var potentialMeeting = {
        'className': value.props.className,
        'term': value.props.term
      }
      if (this.validateSameCourse(currentMeeting, potentialMeeting))
        value.setState({ isDeleted: true });
    });

  },
  validateSameCourse: function (deletedMeeting, potentialMeeting) {
    return (deletedMeeting['className'] === potentialMeeting['className']
            && deletedMeeting['term'] === potentialMeeting['term'])
  },
  render: function() {
    let displayNone = {
      display: 'none'
    };
    let displayBlock = {
      display: 'none'
    };
    // construct the course
    return (
      <li className="course" style={(this.state.isDeleted) ? displayNone : displayBlock}>
        <span className="course-title"><a href="#">{this.props.className}</a></span>
        <span className="course-type">{this.props.session}</span>
        <span className="course-location">{this.props.classroom}</span>
        <span className="course-time">{this.props.time}</span>
        <span className="course-remove" onClick = {this.onDeleteCourse}><i className="fa fa-close"></i></span>
      </li>
    );
  }
});

/*var CourseDayRow = React.createClass({
  render: function() {
    return (
      <div className="day">
          <h4>{this.props.day}</h4> </div>);
  }
});*/

/*var CoursesTable = React.createClass({
  render: function() {
    var rows = [];
    var lastDay = null;
    this.props.courses.forEach(function(course) {
      if (course.quarter.indexOf(this.props.quarterSelection) === -1) {
        return;
      }
      if (course.weekday !== lastDay) {
        rows.push(<CourseDayRow day={course.weekday} key={course.weekday} />);
      }
      rows.push(<CourseRow course={course} key={course._id} />);
      lastDay = course.weekday;
    }.bind(this));
    return (
      <section className="schedule">
        {rows}
      </section>
    );
  }
});*/

/*var FilterDropOverlay = React.createClass({
  render: function() {
    return (
      <div className="dropdown-select-text dropdown-small">
          <span className="dropdown-select-value">
            {this.props.quarterSelection}
          </span>
          <i className="dropdown-select-arrow fa fa-chevron-down"></i>
      </div>
    );
  }
});*/

/*var FilterBar = React.createClass({
  handleChange: function() {
    this.props.onUserInput(
      this.refs.quarterSelectInput.value
    );
    this.props.quarterSelection = this.refs.quarterSelectInput.value;
  },
  render: function() {
    var rows = [];
    var lastCategory = null;
    this.props.quarters.forEach(function(quarter) {
      rows.push( <option key={quarter._id}
          value={quarter.name}>{quarter.name}</option>);
    }.bind(this));
    return (

      <div className="dropdown-wrapper">
        <form className="dropdown-select">
          <FilterDropOverlay
            quarterSelection={this.props.quarterSelection}
            onUserInput={this.handleUserInput}
          />
          <select
            defaultValue={this.props.quarterSelection.name}
            ref="quarterSelectInput"
            onChange={this.handleChange}>
              {rows}
          </select>
        </form>
      </div>

    );
  }
});*/

/*var FilterableScheduleTable = React.createClass({
  getInitialState: function() {
    var filter = this.props.quarters[0].name;
    return {
      quarterSelection: filter
    };
  },
  handleUserInput: function(quarterSelection) {
    this.setState({
      quarterSelection: quarterSelection,
    });
  },
  render: function() {
    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">My Schedule</h3>
            <div className="download-schedule">
                <a className="btn btn-primary"
                href="/api/schedule_ics/{{ schedule_term[0] }}/{{ schedule_term[1] }}">
                Download Schedule</a>
            </div>
            <FilterBar
              quarters={this.props.quarters}
              quarterSelection={this.state.quarterSelection}
              onUserInput={this.handleUserInput}
            />
        </section>
        <CoursesTable
         courses={this.props.courses}
         quarterSelection={this.state.quarterSelection}
       />
      </div>
    );
  }
});*/

/*var COURSES = [
  {_id: 963, weekday: 'Monday', className: 'DES 145 001: History Visual Comm', session: 'Lecture', classroom: 'Wellman Hall 126', time: '2:10 PM - 3:30 PM', quarter: 'Fall 2016'},
  {_id: 964, weekday: 'Monday', className: 'DES 145 001: History Visual Comm', session: 'Discussion', classroom: 'Wellman Hall 126', time: '3:40 PM - 4:00 PM', quarter: 'Fall 2016'},
  {_id: 965, weekday: 'Monday', className: 'ENG 105 001: Thermodyanics', session: 'Lecture', classroom: 'Wellman Hall 106', time: '4:10 PM - 6:00 PM', quarter: 'Winter 2016'},
  {_id: 966, weekday: 'Tuesday', className: 'DES 145 001: History Visual Comm', session: 'Lecture', classroom: 'Wellman Hall 126', time: '2:10 PM - 3:30 PM', quarter: 'Fall 2016'},
  {_id: 967, weekday: 'Tuesday', className: 'DES 145 001: History Visual Comm', session: 'Discussion', classroom: 'Wellman Hall 126', time: '3:40 PM - 4:00 PM', quarter: 'Fall 2016'},
  {_id: 968, weekday: 'Tuesday', className: 'ENG 105 001: Thermodyanics', session: 'Lecture', classroom: 'Wellman Hall 106', time: '4:10 PM - 6:00 PM', quarter: 'Winter 2016'},
  {_id: 969, weekday: 'Wednesday', className: 'DES 145 001: History Visual Comm', session: 'Lecture', classroom: 'Wellman Hall 126', time: '2:10 PM - 3:30 PM', quarter: 'Winter 2016'},
  {_id: 970, weekday: 'Wednesday', className: 'DES 145 001: History Visual Comm', session: 'Discussion', classroom: 'Wellman Hall 126', time: '3:40 PM - 4:00 PM', quarter: 'Winter 2016'},
  {_id: 971, weekday: 'Wednesday', className: 'ENG 105 001: Thermodyanics', session: 'Lecture', classroom: 'Wellman Hall 106', time: '4:10 PM - 6:00 PM', quarter: 'Fall 2016'}
];

var QUARTERS = [
  {_id: 123, name: 'Fall 2016'},
  {_id: 234, name: 'Winter 2016'},
  {_id: 345, name: 'Spring 2016'}
];*/

/**** END OF REACT CODE ****/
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
export var _init = function() {
    setupScheduleForTerm(window.TERM);
    //var sectionsByDay = groupSectionMeetingsByDay();
    //console.log(sectionsByDay);
    //if(sectionsByDay)
    //  sortAndAppendCalendar(sectionsByDay);
    //generateScheduleDeletes();
    ReactDOM.render(
      <FilterableScheduleTable courses={COURSES} quarters={QUARTERS} />,
      document.getElementById('content')
    );
  }

  // Where is ADDED_COURSES_BY_TERM populated
  // Can I get a clean list of the avail quarters?
  // are the quarters defined by year and month?
