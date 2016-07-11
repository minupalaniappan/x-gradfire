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
  delTheCourse: function (elem) { //we will delete all meetings under that type of class
    common.delCourse(elem.id);
    var dayRefs = this.refs;
    for (var day in dayRefs) {
      var meetings = dayRefs[day]['props']['meetings'];
      meetings.forEach(function(val) {
        var meeting = val;
        var reactref = dayRefs[day]['refs'][parseInt(meeting['id'])];
        if (elem['className'] === meeting['courseName'])
          reactref.setState({ isDeleted: true });
      });
    }
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    let displayBlock = {
      display: 'block'
    };
    var termdata = this.props.days;
    var term = this.props.term;
    // Construct each day included in the term
    var days = [];
    var deletefunc = this.delTheCourse;
    termdata.forEach(function (obj) {
      var dayProps = {
        day: obj['day'],
        meetings: obj['meetings'],
        term: term,
        termScopeDelete: deletefunc
      }
      days.push(<Day ref = {obj['day']} {...dayProps} />);
    });
    return (
      //If we want to show this term, we show it.
      <div style={(!this.state.isShown) ? displayNone : displayBlock}>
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
    var meetings = [];
    var term = this.props.term;
    var id = this.props.id;
    var deleteFunc = this.props.termScopeDelete;
    meetingsdata.forEach(function(obj) {
      var meetingProps = {
        className: obj['courseName'],
        session: obj['session'],
        classroom: obj['classroom'],
        time: obj['time'],
        term: term,
        id: id,
        deleteCourse: deleteFunc
      }
      // construct each meeting with the props given above
      meetings.push(<Meeting ref = {obj['id']} {...meetingProps} />);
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
  render: function() {
    let displayNone = {
      display: 'none'
    };
    let displayBlock = {
      display: 'block'
    };
    // construct the course
    return (
      <li className="course" style={(this.state.isDeleted) ? displayNone : displayBlock}>
        <span className="course-title"><a href="#">{this.props.className}</a></span>
        <span className="course-type">{this.props.session}</span>
        <span className="course-location">{this.props.classroom}</span>
        <span className="course-time">{this.props.time}</span>
        <span className="course-remove" onClick={() => this.props.deleteCourse(this.props)}><i className="fa fa-close"></i></span>
      </li>

    );
  }
});

/**** END OF REACT CODE ****/

var loadMeetings = function () {
  var term = window.ADDED_COURSES_BY_TERM[0]['term'];
  var scheduleBlock = window.ADDED_COURSES_BY_TERM[0]['days'];
  var termProps = {
    term: term,
    days: scheduleBlock
  }
  ReactDOM.render(<Term {...termProps}/>, document.getElementsByClassName("schedule")[0]);
}



export var _init = function() {
  loadMeetings();
}

  // Where is ADDED_COURSES_BY_TERM populated
  // Can I get a clean list of the avail quarters?
  // are the quarters defined by year and month?
