import * as common from 'common'

var FilterableScheduleTable = React.createClass({
  getInitialState: function() {
    return {
      quarterSelection: this.props.year + '' + this.props.term,
      quarterText: this.props.currTerm,
      year: this.props.year,
      term: this.props.term,
    };
  },
  handleUserInput: function(quarterSelection, quarterText, year, term) {
    this.setState({
      quarterSelection: quarterSelection,
      quarterText: quarterText,
      year: year,
      term: term
    });
  },
  render: function() {
    terms = [];
    var barKey = common.createReactRootIndex();
    var allTerms = this.props.schedule;
    var qSelection = this.state.quarterSelection;
    var qText = this.state.quarterText;
    var filterBarProps = {
      quarters: this.props.quarters,
      quarterSelection: qSelection,
      quarterText: qText,
      onUserInput: this.handleUserInput
    }
    var linkProps = {
      year: this.state.year,
      term: this.state.term
    }
    allTerms.forEach(function (term) {
      var termProps = {
        term: term['term'],
        days: term['days'],
        quarterSelection: qSelection
      }
      terms.push(<Term key={term['term']} {...termProps}/>);
    });
    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">My Schedule</h3>
            <FilterBar key={barKey} {...filterBarProps} />
            <DownloadButton {...linkProps} />
        </section>
        {terms}
      </div>
    );
   }
 });

 /*
   The term represents all the days that are included in the term.
 */

var Term = React.createClass({
  delTheCourse: function (elem) {
    //we will delete all meetings under that type of class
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
      days.push(<Day key={obj['key']} ref={obj['day']} {...dayProps} />);
    });
    return (
      //If we want to show this term, we show it.
      <div className="schedule" style={!(this.props.term===this.props.quarterSelection) ? displayNone : displayBlock}>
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
      meetings.push(<Meeting key={obj['key']} ref = {obj['id']} {...meetingProps} />);
    });
    // return the day and all the course children underneath it
    return (
      <div className="day">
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

var FilterDropOverlay = React.createClass({
  render: function() {
    return (
      <div className="dropdown-select-text dropdown-small">
          <span className="dropdown-select-value">
            {this.props.quarterText}
          </span>
          <i className="dropdown-select-arrow fa fa-chevron-down"></i>
      </div>
    );
  }
});

var FilterBar = React.createClass({
  handleChange: function(e) {
    var qText = this.refs.quarterSelectInput[this.refs.quarterSelectInput.selectedIndex].text;
    var year = this.refs.quarterSelectInput.value.substring(0,4);
    var term = this.refs.quarterSelectInput.value.substring(4,6);
    this.props.onUserInput(
      this.refs.quarterSelectInput.value, qText, year, term
    );
    this.props.quarterText = qText;
  },
  render: function() {
    var rows = [];
    var lastCategory = null;
    this.props.quarters.forEach(function(quarter) {
      rows.push(<option key={quarter.key} value={quarter.key}>{quarter.value}</option>);
    }.bind(this));
    var overlayProps = {
      quarterText: this.props.quarterText
    }
    return (
      <div className="dropdown-wrapper">
        <form className="dropdown-select">
          <FilterDropOverlay {...overlayProps} />
          <select
            defaultValue={this.props.quarterSelection}
            ref="quarterSelectInput"
            onChange={this.handleChange}>
              {rows}
          </select>
        </form>
      </div>
     );
   }
 });

var DownloadButton = React.createClass({
 render: function() {
   var href = '/api/schedule_ics/' + this.props.year + '/' + this.props.term;
   return(
     <div className="download-schedule">
         <a className="btn btn-primary"
         href={'/api/schedule_ics/' + this.props.year + '/' + this.props.term}>Download Schedule</a>
     </div>
   );
 }
});
/**** END OF REACT CODE ****/

var loadMeetings = function () {
  var year = window.TERM[0];
  var term = window.TERM[1];
  var key = window.ADDED_COURSES_BY_TERM[0]['key'];
  var terms = window.ADDED_COURSES_BY_TERM[0]['terms'];
  var scheduleBlock = window.ADDED_COURSES_BY_TERM[0]['schedule'];
  var currTerm = window.PRETTY_SESSION_BY_MONTH[term] + ' ' + year;
  console.log(currTerm);
  var termProps = {
    year: year,
    term: term,
    schedule: scheduleBlock,
    quarters: terms,
    currTerm: currTerm
  }
  ReactDOM.render(
    <FilterableScheduleTable key={key} {...termProps}/>,
    document.getElementsByClassName("term-schedule")[0]);
}

export var _init = function() {
  loadMeetings();
}
