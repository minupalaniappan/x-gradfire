import * as common from 'common'

export var CourseFilter = React.createClass({
  getInitialState: function () {
    return ({
      value: 'All'
    })
  },
  change: function(event){
    this.setState({value: event.target.value}, this.props.filterByTopic(event.target.value));
  },
  render: function () {
    var optionelems = [];
    window.GE_PROGRESS.forEach(function(obj) {
      optionelems.push((<option>{ obj[0] }</option>))
    });
    return (
      <div className="dropdown-wrapper">
        <div className="dropdown-select">
            <div className="dropdown-select-text dropdown-small">
                <span className="dropdown-select-value">{this.state.value}</span><i className="dropdown-select-arrow fa fa-chevron-down"></i>
            </div>
            <select value={this.state.value} onChange={this.change}>
                <option value = "All">{"All"}</option>
                { optionelems }
            </select>
        </div>
      </div>
    )
  }
})

export var TermBody = React.createClass({
  filterByTopic: function (fullfilment) {
    if (fullfilment === 'All') {
      this.showAll();
    } else {
      this.showOneFullfilment(fullfilment);
    }
  },
  showAll: function () {
    for (id in this.refs) {
      this.refs[id].setState({
        isShown: true
      });
      for (course in this.refs[id].refs) {
        var uniqcourse = this.refs[id].refs[course];
        uniqcourse.setState({
          isShown: true
        });
      }
    }
  },
  showOneFullfilment: function (fullfilment) {
    this.showAll();
    for (id in this.refs) {
      var hasNone = false; // check if it has any courses when filtered
      var term = this.refs[id];
      for (course in this.refs[id].refs) {
        var hasFullfilment = false;
        var uniqcourse = this.refs[id].refs[course];
        uniqcourse.props.areas.forEach(function (area) {
          if (fullfilment === area) {
            hasFullfilment = true;
            hasNone = true;
          }
        });
        console.log(hasFullfilment);
        if (!hasFullfilment) {
          uniqcourse.setState({
            isShown: false
          })
        }
      }
      if (!hasNone) {
        term.setState({
            isShown: false
        })
      }
    }
  },
  render: function () {
    var filterprops = {
      filterByTopic: this.filterByTopic
    }

    var terms = loadCoursesTaken();
    var filter = (<CourseFilter {...filterprops}/>);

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
  /* The props for this element include
    term, year
    classes
  */
  getInitialState: function () {
    return ({
      isShown: true
    });
  },
  render: function () {
    var coursesdata = this.props.courses; //answers array
    var elem = this;
    var courses = [];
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
        qid: obj['adviceQuestionId'],
        areas: obj['ge_areas']
      }
      courses.push(<TermCourse ref = {obj['course']} {...classprops}/>);
    });
    let displayNone = {
      display: 'none'
    };
    return (
      <div className = "term" style={(!this.state.isShown) ? displayNone : {}}>
        <h4 className ="term-title">{this.props.term}, {this.props.year}</h4>
        <ul className = "courses-list">
          { courses }
        </ul>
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
      advice: 'Give Advice',
      isShown: true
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
    if (!this.state.answered) {
      responseBox.setState({
        isShown: !currentIsShown
      });
      this.setState({
        advice: this.determineBtnText(currentAdviceText)
      });
    }
  },
  addAdvice: function () {
    var replybtn = this;
    var response = this.refs['response'];
    if (response.state.response) {
      this.setState({
        advice: 'Advice sent!',
        answered: true
      });
      response.setState({
        isShown: false
      });
    }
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
      <li className="course" style={(!this.state.isShown) ? displayNone : {}}>
          <p className="course-professor">{this.props.teacher}</p>
          <a className="course-title" href={this.props.url}>
              <span>{this.props.subject} {this.props.number}</span>: {this.props.title}
          </a>
          <div className="course-action">
              <a onClick = {this.onClickAdvice}className="btn btn-small btn-gray" style={(this.props.hasAnswered) ? displayNone : {}}>{this.state.advice}</a>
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
      body.push(<ProgressSection {...sectionprops} />);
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

export function loadCoursesTaken() {
  var terms = [];
  var termdata = window.COMPLETED_COURSES;
  termdata.forEach(function (val) {
    var termprops = {
      term: val[0][1],
      year: val[0][0],
      courses: val[1]
    }
    var id = termprops['term']+termprops['year'];
    terms.push(<Term ref = {id} {...termprops} />);
  });
  return (terms);
}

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

  var renderedProgress = <Progress {...props}/>;
  return (renderedProgress);
}


export function _init() {
  ReactDOM.render(<TermBody />, document.getElementsByClassName("bottom-right")[0]);
  ReactDOM.render(<ProgressBody />, document.getElementsByClassName("progress-list")[0]);
}