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

  }

  // Where is ADDED_COURSES_BY_TERM populated
  // Can I get a clean list of the avail quarters?
  // are the quarters defined by year and month?
