import * as common from 'common'
import * as update from 'update'

export var CourseFilter = React.createClass({
  change: function(){
    var event = document.getElementById("fullfilments");
    this.props.filterByTopic(event.options[event.selectedIndex].value);
  },
  render: function () {
    var optionelems = [];
    window.GE_PROGRESS.forEach(prog => {
      optionelems.push((<option key={common.createReactRootIndex()} value = {prog[0]}>{ prog[0] }</option>));
    });
    return (
      <div className="dropdown-wrapper">
        <div className="dropdown-select">
            <div className="dropdown-select-text dropdown-small">
                <span className="dropdown-select-value">{this.props.ge}</span><i className="dropdown-select-arrow fa fa-chevron-down"></i>
            </div>
            <select id = "fullfilments" onChange={this.change}>
                <option value = "All">{"All"}</option>
                { optionelems }
            </select>
        </div>
      </div>
    )
  }
})

export var TermBody = React.createClass({
  getInitialState: function () {
    return ({
      terms: this.props.terms,
      ge: 'All'
    });
  },
  loadCoursesTaken: function (terms) {
    var termelems = [];
    terms.forEach(ter => {
      var id = ter[0][0]+ter[0][1];
      termelems.push(<Term key={common.createReactRootIndex()} ref = {id} term= { ter } />);
    });
    return (termelems);
  },
  filterCourses: function (ge) {
    this.setState({
      terms: update.removeCoursesFromTerm(this.props.terms, ge),
      ge: ge
    });
  },
  render: function () {
    var filter = (<CourseFilter key={common.createReactRootIndex()} ge = {this.state.ge} filterByTopic = {this.filterCourses}/>);
    var terms = this.loadCoursesTaken(this.state.terms);
    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">Courses Taken</h3>
            <div className="page-header-right">
              { filter }
            </div>
        </section>
        <div className = "term-list">{ terms }</div>
      </div>
    )
  }
});

export var Term = React.createClass({
  render: function () {
    var termdata = this.props.term; //answers array
    var courses = [];
    termdata[1].forEach(course => {
      courses.push(<TermCourse key={common.createReactRootIndex()} {...course}/>);
    });
    return (
      <div className = "term">
        <h4 className ="term-title">{termdata[0][1]}, {termdata[0][0]}</h4>
        <ul className = "courses-list">
          { courses }
        </ul>
      </div>
    )
  }
});

export var TermCourse = React.createClass({
  getInitialState: function() {
    return({
      answered: this.props.hasAnswered,
      advice: update.mapElementTextToState('advice', false, this.props.hasAnswered),
      isShown: false
    })
  },
  onClickAdvice: function () {
    this.setState({
      advice: update.mapElementTextToState('advice', !this.state.isShown, this.state.answered),
      isShown: !this.state.isShown
    });
  },
  addAdvice: function (content) {
    if (content) {
      this.setState({
        advice: update.mapElementTextToState('advice', true, true),
        answered: true
      }, this.setState({
        isShown: false
      }));
      common.addAnswer(content, this.props.adviceQuestionId);
    }

  },
  render: function () {
    var responseBox, adviceBox;
    if (this.state.isShown)
      responseBox = (<common.Response key={common.createReactRootIndex()} ref = {'response'} sendResponse = {this.addAdvice} />);
    if (!this.state.answered)
      adviceBox = (<a onClick = {this.onClickAdvice} className="btn btn-small btn-gray">{this.state.advice}</a>)
    return (
      <li className="course">
          <p className="course-professor">{'Sean Davis'}</p>
          <a className="course-title" href={this.props.url}>
              <span>{this.props.subject} {this.props.number}</span>: {this.props.course}
          </a>
          <div className="course-action">
              { adviceBox }
              <span className="questions-count">{this.props.questionCount} unanswered questions</span>
          </div>
          <p className="course-category">{this.props.subject}</p>
          <div>{ responseBox }</div>
      </li>
    )
  }
});

export var Progress = React.createClass({
  render: function () {
    let percentageStyle = { //the width of the bar
      width: this.props.percentage + "%"
    };
    let majorDisplay = { //if this is a major, we can't show possible classes
      display: "none"
    };
    return (
      <li>
        <span>{this.props.title}</span>
        <div className="progress-bar-wrapper">
            <div className="progress-bar" id="major1_progress" style={percentageStyle}>
                <span className="progress-percentage" id="major1_progress_percentage">{this.props.percentage}%</span>
            </div>
        </div>
        <a href="{this.props.query}" style={(this.props.isMajor) ? majorDisplay : {}}>find classes</a>
      </li>
    )
  }
});

export var ProgressBody = React.createClass({
  render: function () {
    var body = [];
    var totalElems = loadProgress();
    totalElems.forEach(function (section) {
      var sectionprops = {
        title: section[0].props.category,
        cards: section
      }
      body.push(<ProgressSection key={common.createReactRootIndex()} {...sectionprops} />);
    });
    progressBody = (<div>{ body }</div>)
    return(<div>{ progressBody }</div>);
  }
});

export var ProgressSection = React.createClass({
  render: function () {
    var title = this.props.title;
    var cards = this.props.cards;
    return (
      <ul id={ title }>
        <label>{ title }</label>
        { cards }
      </ul>
    )
  }
});

export function loadProgress() {
  var majors = [];
  var coreliteracies = [];
  var topicalbreadth = [];
  for (key in window.MAJOR_PROGRESS){
    var major = window.USER_META['majors'].filter(function(major_option) {
      return major_option['id'] == key;
    })[0];
    majors.push(buildProgressCard(window.MAJOR_PROGRESS[key], 'major', major['name']));
  }
  for (var i = 0; i < window.GE_PROGRESS.length; i++) {
    switch (window.GE_PROGRESS[i][1]['category']) {
      case 'Core Literacies':
        coreliteracies.push(buildProgressCard(window.GE_PROGRESS[i], 'ge'));
        break;
      case 'Topical Breadth':
        topicalbreadth.push(buildProgressCard(window.GE_PROGRESS[i], 'ge'));
        break;
      default:
        break;
    }
  }
  return ([majors, coreliteracies, topicalbreadth]);
}

export function buildProgressCard(card, type, name) {
  var isMajor, props, query, category, percentage;
  if (type === 'major') {
    isMajor = true;
    category = name;
    query = '';
    percentage = card['completion'] * 100;
  } else {
    isMajor = false;
    category = card[1]['category'];
    query = card['url'];
    percentage = card[1]['completion'] * 100;
  }

  props = {
    title: card[0],
    percentage: Math.round(percentage),
    query: query,
    isMajor: isMajor,
    category: category
  }

  var renderedProgress = <Progress key={common.createReactRootIndex()} {...props}/>;
  return (renderedProgress);
}


export function _init() {
  ReactDOM.render(<TermBody key={common.createReactRootIndex()} terms = {window.COMPLETED_COURSES}/>, document.getElementsByClassName("bottom-right")[0]);
  ReactDOM.render(<ProgressBody key={common.createReactRootIndex()} />, document.getElementsByClassName("progress-list")[0]);
}