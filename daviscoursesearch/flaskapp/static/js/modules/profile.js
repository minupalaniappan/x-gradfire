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
    var courses = [];
    var coursesdata = this.props.courses; //answers array
    coursesdata.forEach(function(obj) {
      var classprops = {
        teacher: "Sean Davis",
        subject: obj['subject'],
        number: obj['number'],
        title: obj['course'], //must be replaced
        questionCount: obj['questionCount'], //must be replaced
        category: obj['subject'],
        url: obj['url'],
        hasAnswered: obj['hasAnswered'],
        qid: obj['adviceQuestionId']
      }
      courses.push(<TermCourse {...classprops} />)
    })
    return (
      <div className = "term">
        <h4 className ="term-title">{this.props.term}, {this.props.year}</h4>
        <div className = "courses-list">
          { courses }
        </div>
      </div>
    )
  }
});

export var TermCourse = React.createClass({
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
      answered: this.props.hasAnswered,
      advice: 'Give Advice'
    })
  },
  determineBtnText: function (text) {
    if (text === 'Give Advice')
      return ('Close');
    return ('Give Advice');
  },
  onClickAdvice: function () {
    var responseBox = this.refs['response'];
    var currentIsShown = responseBox.state.isShown;
    var currentAdviceText = this.state.advice;
    responseBox.setState({
      isShown: !currentIsShown
    });
    this.setState({
      advice: this.determineBtnText(currentAdviceText)
    });

  },
  addAdvice: function () {

  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    var responseProps = {
      id: this.props.qid, //must be replaced
      sendResponse: this.addAdvice
    }
    var responseBox = <common.Response ref = {'response'} {...responseProps} />;
    return (
      <li className="course" ref = {this.props.qid}>
          <p className="course-professor">{this.props.teacher}</p>
          <a className="course-title" href={this.props.url}>
              <span>{this.props.subject} {this.props.number}</span>: {this.props.title}
          </a>
          <div className="course-action">
              <a onClick = {this.onClickAdvice}className="btn btn-small btn-gray" style={(!this.props.hasAnswered) ? displayNone : {}}>{this.state.advice}</a>
              <span className="questions-count">{this.props.questionCount} unanswered questions</span>
          </div>
          <p className="course-category">{this.props.category}</p>
          <div>{ responseBox }</div>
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
  var terms = [];
  var termdata = window.COMPLETED_COURSES;
  termdata.forEach(function (val) {
    var termprops = {
      term: val[0][1],
      year: val[0][0],
      courses: val[1]
    }
    terms.push(<Term {...termprops} />);
  });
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
  ReactDOM.render(<TermBody />, document.getElementsByClassName("term-list")[0]);
  ReactDOM.render(<ProgressBody />, document.getElementsByClassName("progress-list")[0]);
}