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
      prompt: update.mapElementTextToState('prompt', focusFlagForQuestion)
    })
  },
  toggleResponseBox: function () {
    this.setState({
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
    var questionResponseBox = (<common.Response type={'question_ask'} key={common.createReactRootIndex()} sendResponse={this.addQuestion} autoFocus={common.getUrlParameters()['ask']}/>);
    return (
      <div className = "column-12 card-col">
        { questionResponseBox }
      </div>
    )
  }
});

var AdviceBody = React.createClass({
  addAdvice: function (text) {
    Advice.addAdvice(text, window.COURSE['subject'], window.COURSE['number'], window.COURSE['title'], (payload) => {
    });
  },
  render: function () {
    var advice = (<common.PaginatedAdvice adviceApiFunc={Advice.forCourse.bind(null, window.COURSE['subject'], window.COURSE['number'])}/>);
    var responseBox = (<common.Response type={'advice'} sendResponse={this.addAdvice}/>);
    return (
      <div>
        <div className="column-12 card-col">
          {responseBox}
        </div>
        { advice }
      </div>
    );
  }
})

var QuestionBody = React.createClass({
  getInitialState: function () {
    return ({
      localQuestions: []
    });
  },
  sendQuestion: function (response) {
    var addedQuestion;
    common.addQuestion(response, (payload) => {

      addedQuestion = (<common.Question {...JSON.parse(payload)}/>);
    });
    this.setState({
      localQuestions: this.state.localQuestions.push(addedQuestion)
    })
  },
  render: function () {
    var responseBox = (<QuestionPrompt key={common.createReactRootIndex()} writeQuestion = {this.sendQuestion} deleteQuestion = {this.deleteQuestion}/>)
    return (
      <div>
        { responseBox }
          <div>
            { this.state.localQuestions }
            <common.PaginatedQuestions questionApiFunc={Questions.forCourse.bind(null, window.COURSE['subject'], window.COURSE['number'])} content={window.QUESTIONS}/>
          </div>
      </div>
    )
  }
 });

export var _init = function() {
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
  ReactDOM.render(<QuestionBody questions={ window.COURSE['questions'] } key={common.createReactRootIndex()} />,
  document.getElementsByClassName("course-questions")[0]);
  ReactDOM.render(<AdviceBody key={common.createReactRootIndex()} />,
  document.getElementsByClassName("course-advice")[0]);
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
  document.getElementById('course-add-delete-container'));

  if (window.USER_META['role'] === 'student')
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
