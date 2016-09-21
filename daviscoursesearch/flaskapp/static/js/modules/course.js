import * as common from 'common'
import * as update from 'update'
import * as graph from 'graph'
import * as infiniteload from 'infiniteload'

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
      questionResponseBox = (<common.Response key={common.createReactRootIndex()} sendResponse={this.addQuestion} autoFocus={common.getUrlParameters()['ask']}/>);
    if (!window.USER_META)
      askAQuestion = (<div className = "ask-question-wrapper"><span>Ask anything about this course.</span><a href = {'/'}><button className="btn btn-primary" type="button">{this.state.prompt}</button></a></div>);
    else
      askAQuestion = (<div className = "ask-question-wrapper"><span>Ask anything about this course.</span><button className="btn btn-primary" type="button" onClick = {this.toggleResponseBox}>{this.state.prompt}</button></div>);
    return (
      <div>
        <section className="page-header">
            <h3 className="page-title">Questions</h3>
        </section>
        <div className="ask-question-wrapper">
            { askAQuestion }
        </div>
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
      advicedata: this.props.advice
    });
  },
  render: function () {
    return (
      <section className="page-header">
        <h3 className="page-title">Advice</h3>
      </section>
    );
  }
})

var QuestionBody = React.createClass({
  getInitialState: function () {
    return ({
      questiondata: this.props.questions
    })
  },
  deleteQuestion: function (id) {
    this.setState({
      questiondata: update.deleteItem(this.state.questiondata, id)
    }, common.delQuestion(id));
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
  renderQuestions: function (questions) {
    return (<infiniteload.InfiniteList key={common.createReactRootIndex()} content={questions} type={'question'} fetchComponentsWithCallback={()=>{}}/>);
  },
  render: function () {
    var elems, responseBox;
    responseBox = (<QuestionPrompt key={common.createReactRootIndex()} writeQuestion = {this.sendQuestion}/>)
    if (Array.isArray(this.state.questiondata))
      elems = (this.renderQuestions(this.state.questiondata));
    return (
      <div>
        { responseBox }
        <div className="questions-list">
          { elems }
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
  ReactDOM.render(<AdviceBody advice={''} key={common.createReactRootIndex()} />,
  document.getElementsByClassName("course-advice")[0]);
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
  document.getElementById('course-add-delete-container'));

  if (window.COURSE['grades'].length && window.USER_META) {
    var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
    term = term['term_month'] +"," + term['term_year'];
    ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>,
    document.getElementById('distribution'));
  }

};
