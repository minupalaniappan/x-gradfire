import * as common from 'common'

export var TermBody = React.createClass({
  render: function () {
    var terms = loadCoursesTaken();
    return (
      <div>{ terms }</div>
    )
  }
});

export var Term = React.createClass({
  /* The props for this element include
    term, year
    classes
  */
  render: function () {
    var courses;
    var coursesdata = this.props.courses; //answers array
    courses = coursesdata.map(function(obj, num){ //iterate through this array
      var classprops = {
        teacher: obj['teacher'],
        subject: obj['subject'],
        number: obj['number'],
        title: obj['number'],
        questionCount: 0, //must be replaced
        category: 'Computer Science',
        url: obj['url'],
        hasAnswered: false,
        qid: obj['id']
      }
      return (<Class {...classprops} />);
    });

    return (
      <div>
        <h4 class="term-title">{this.props.quarter}</h4>
        <div className = "courses-list">
          { courses }
        </div>
      </div>
    )
  }
});

export var Class = React.createClass({
  /* The props for this element include
    teacher
    subject
    number
    title
    userHasAnswered
    Questions
    Category
  */
  getInitialState: function() {
    return({
      responseForm: false, //comment won't be deleted on load
      answered: this.props.hasAnswered,
      advice: 'Give Advice'
    })
  },
  onClickAdvice: function () {
    if(!this.state.responseForm) {
      this.setState({
        responseForm: true,
        advice: 'Close'
      });
    }
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    var responseProps = {
      requiredToDOM: false,
      hasSkip: true,
      qid: 124 //must be replaced
    }
    var responseBox = <common.Respond {...responseProps} />;
    return (
      <li className="course">
          <p className="course-professor">{this.props.teacher}</p>
          <a className="course-title" href="{this.props.url}">
              <span>{this.props.subject} {this.props.number}</span>: {this.props.title}
          </a>
          <div className="course-action">
              <a onClick = {this.onClickAdvice}className="btn btn-small btn-gray" style={(!this.props.hasAnswered) ? displayNone : {}}>{this.state.advice}</a>
              <span className="questions-count">{this.props.questionCount} unanswered questions</span>
          </div>
          <p className="course-category">{this.props.category}</p>
          <div style={(!this.props.hasAnswered || this.state.responseForm) ? displayNone : {}}>{ responseBox }</div>
      </li>
    )
  }
});

export var Progress = React.createClass({
  /* Required props
    title
    percentage
    query
    isMajor
  */
  render: function () {
    let percentageStyle = { //the width of the bar
      width: this.props.percentage + "%"
    };
    let majorDisplay = { //if this is a major, we can't show possible classes
      display: "none"
    };
    return (
      <div>
        <label>{this.props.category}</label>
        <span>{this.props.title}</span>
        <div className="progress-bar-wrapper">
            <div className="progress-bar" id="major1_progress" style={percentageStyle}>
                <span className="progress-percentage" id="major1_progress_percentage">{this.props.percentage}</span>
            </div>
        </div>
        <a href="{this.props.query}" style={(this.props.isMajor) ? majorDisplay : {}}>find classes</a>
      </div>
    )
  }
});

export var ProgressBody = React.createClass({
  render: function () {
    var totalElems = loadProgress();
    progressBody = (<div>{ totalElems }</div>)
    return(<div>{ progressBody }</div>);
  }
});

export function loadCoursesTaken() {

  /*var termsdata = this.props.allTerms;
    var terms = termsdata.map(function(obj, idx) {
      var termProps = {
        'quarter': obj['quarter'],
        'courses': obj['courses'],
      }
      return (<Term {...termProps} />)
    });*/
  var terms = [];
  var questions = _.groupBy(window.QUESTIONS, function(question){ return (question['term_year']) });
  for (key in questions) {
    questions[key] = _.groupBy(questions[key], function(course) { return (course['term_month']) });
  }
  for (year in questions) {
    for (month in questions[year]) {
      var course = questions[year][month];
      var termprops = {
        term: month,
        year: year,
        courses: course
      }
      terms.push(<Term {...termprops} />);
    }
  }
  return (terms);
}

export function loadProgress() {
  var elems = [];
  for (key in window.MAJOR_PROGRESS){
    var major = window.USER_META['majors'].filter(function(major_option) {
      return major_option['id'] == key;
    })[0];
    elems.push(buildProgressCard(window.MAJOR_PROGRESS[key], 'major', major['name']));
  }
  for (var i = 0; i < window.GE_PROGRESS.length; i++) {
    elems.push(buildProgressCard(window.GE_PROGRESS[i], 'ge'));
  }
  return (elems);
}

export function buildProgressCard(card, type, name) {
  var props;
  if(type === 'major') { //build major card
    props = {
      title: name,
      percentage: card['completion'] * 100,
      query: '',
      isMajor: true,
      category: 'Major'
    }
  } else { //build ge card
    props = {
      title: card[0],
      percentage: card[1]['completion'] * 100,
      query: card['url'],
      isMajor: false,
      category: card[1]['category']
    }
  }
  var renderedProgress = <Progress {...props}/>;
  return (renderedProgress);
}


export function _init() {
  loadCoursesTaken();
  ReactDOM.render(<ProgressBody />, document.getElementsByClassName("progress-list")[0]);
}