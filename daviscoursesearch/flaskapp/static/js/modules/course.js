import * as common from 'common'
import * as profnote from 'profnote'
import * as update from 'update'
import * as graph from 'graph'
import { Questions, Advice } from 'api'

var sectionModalParameters = {};
   var errors = {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
    };

var QuestionPrompt = React.createClass({
  getInitialState: function () {
    var focusFlagForQuestion = common.getUrlParameters()['ask'];
    if (parseInt(focusFlagForQuestion) && window.USER_META)
      focusFlagForQuestion = true;
    else
      focusFlagForQuestion = false;
    return ({
      isShown: focusFlagForQuestion,
      prompt: update.mapElementTextToState('prompt', focusFlagForQuestion)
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
      questionResponseBox = (<common.Response type={'question'} key={common.createReactRootIndex()} sendResponse={this.addQuestion} autoFocus={common.getUrlParameters()['ask']}/>);
    if (!window.USER_META)
      askAQuestion = (<a href = {'/'}><button className="btn btn-primary" type="button">{this.state.prompt}</button></a>);
    else
      askAQuestion = (<button className="btn" type="button" onClick = {this.toggleResponseBox}>{this.state.prompt}</button>);
    return (
      <div>
        <section className="page-header">
            { askAQuestion }
        </section>
        <div className="ask-question">
          { questionResponseBox }
        </div>
      </div>
    )
  }
});

var AdviceBody = React.createClass({
  getInitialState: function () {
    return ({
      advicedata: this.props.advice,
    });
  },
  renderAdvice: function () {
    return (<common.PaginatedAdvice adviceApiFunc={Advice.forCourse.bind(null, window.COURSE['subject'], window.COURSE['number'])} title={'Student advice'}/>);
  },
  render: function () {
    var advice = this.renderAdvice();
    var responseBox = (<common.Response type={'advice'}/>);
    return (
      <div>
        {responseBox}
        { advice }
      </div>
    );
  }
})

var QuestionBody = React.createClass({
  getInitialState: function () {
    return ({
      questiondata: this.props.questions
    })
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
  render: function () {
    var responseBox;
    responseBox = (<QuestionPrompt key={common.createReactRootIndex()} writeQuestion = {this.sendQuestion} deleteQuestion = {this.deleteQuestion}/>)
    return (
      <div>
        { responseBox }
        <div className="questions-list">
          <common.PaginatedQuestions questionApiFunc={Questions.forCourse.bind(null, window.COURSE['subject'], window.COURSE['number'])} content={window.QUESTIONS} title={'Answer questions'} />
        </div>
      </div>
    )
  }
 });

var RegisterToViewGrades = React.createClass({
  render: function() {
    return (
      <div>

      </div>
    );
  }
})

export var _init = function() {
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
  ReactDOM.render(<QuestionBody questions={ window.COURSE['questions'] } key={common.createReactRootIndex()} />,
  document.getElementsByClassName("course-questions")[0]);
  ReactDOM.render(<AdviceBody key={common.createReactRootIndex()} />,
  document.getElementsByClassName("course-advice")[0]);
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
  document.getElementById('course-add-delete-container'));

  if (window.USER_META['role'] !== 'student')
    ReactDOM.render(<profnote.profNote />, document.getElementById('course-prof-note'));
  else
    ReactDOM.render(<profnote.profNoteToStudent />, document.getElementById('course-prof-note'));

  if (window.COURSE['grades'].length && window.USER_META) {
    var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
    term = term['term_month'] +"," + term['term_year'];
    ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>,
    document.getElementById('distribution'));
  }

};
