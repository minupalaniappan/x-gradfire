import * as common from 'common'
import * as update from 'update'

var ScheduleBody = React.createClass({
  getInitialState: function () {
    var initialTerm = this.props.terms[0]['terms'][0];
    return ({
      termdata: update.fetchTerm(initialTerm['key'], this.props.terms[0]['schedule']),
      term: initialTerm['key'],
      prettyQuarter: initialTerm['value']
    })
  },
  changeTerm: function (event) {
    var newTerm = update.fetchTerm(event.target.value, this.props.terms[0]['schedule']);
    this.setState({
      termdata: newTerm,
      term: event.target.value,
      prettyQuarter: event.target[event.target.selectedIndex].text
    })
  },
  getTerms: function (terms) {
    var termarr = [];
    terms.forEach(term => {
      termarr.push((<option value = {term['key']}>{term['value']}</option>));
    });
    return (termarr);
  },
  deleteCourse: function (props) {
    common.delCourse(parseInt(props.courseid), "");
    this.setState({
      termdata: update.deleteMeeting(props.id, this.state.termdata)
    });
  },
  render: function () {
    var rows = this.getTerms(this.props.terms[0]['terms']);
    var term;
    if (this.state.termdata)
      term = (<Term termdata = {this.state.termdata} deleteCourse={this.deleteCourse}/>);
    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">My Schedule</h3>
            <div className="dropdown-wrapper">
              <form className="dropdown-select">
                <div className="dropdown-select-text dropdown-small">
                    <span className="dropdown-select-value">
                      {this.state.prettyQuarter}
                    </span>
                    <i className="dropdown-select-arrow fa fa-chevron-down"></i>
                </div>
                <select onChange={this.changeTerm} value = {this.state.term}>
                    {rows}
                </select>
              </form>
            </div>
            <div className="download-schedule">
                <a className="btn btn-primary" href={'/api/schedule_ics/' + this.state.year + '/' + this.state.term}>Download Schedule</a>
            </div>
        </section>
        { term }
      </div>

    );
  }
});

var Term = React.createClass({
  render: function () {
    var days = [];
    var daysdata = this.props.termdata;
    daysdata.forEach(day => {
        day.deleteCourse = this.props.deleteCourse;
        days.push(<Day {...day}/>);
    });
    return (
      <div className="schedule">
        { days }
      </div>
    )
  }
});

var Day = React.createClass({
  render: function () {
    var meetingsdata = this.props.meetings;
    var meetings = [];
    meetingsdata.forEach(meeting => {
      meeting.deleteCourse = this.props.deleteCourse;
      meetings.push(<Meeting {...meeting} />);
    });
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
  render: function () {
    return (
      <li className="course">
        <span className="course-title"><a href="#">{this.props.courseName}</a></span>
        <span className="course-type">{this.props.session}</span>
        <span className="course-location">{this.props.classroom}</span>
        <span className="course-time">{this.props.time}</span>
        <span className="course-remove" onClick={this.props.deleteCourse.bind(null, this.props)}><i className="fa fa-close"></i></span>
      </li>
    )
  }
});

export var _init = function() {
  if (window.ADDED_COURSES.length) {
    var dupeData = JSON.parse(JSON.stringify(window.ADDED_COURSES_BY_TERM));
    ReactDOM.render(<ScheduleBody terms={dupeData}/>, document.getElementsByClassName("term-schedule")[0]);
  }
}
