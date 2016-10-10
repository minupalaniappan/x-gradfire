'use strict';
import "../../../../../node_modules/babel-polyfill/dist/polyfill";
import * as update from 'update'
import Autocomplete from 'autocomplete'
import "../../../../../node_modules/whatwg-fetch/fetch";
import * as infiniteload from 'infiniteload'
import { Questions } from 'api'
import { GenericBlock } from 'block'


var sassVariables;

var GLOBAL_MOUNT_POINT_MAX = Math.pow(2, 53);

export function adjustHeight(el){
    el.target.style.height = (el.scrollHeight > el.clientHeight) ? (el.scrollHeight)+"px" : "60px";
}

export function createReactRootIndex () {
    return Math.ceil(Math.random()  * GLOBAL_MOUNT_POINT_MAX);
  }

export function prettyDateAndTime() {
    var now = new Date();
    return [(now.getMonth() + 1), now.getDate(), now.getFullYear()].join('/');
  }

export function prettyTimeStamp(string) {
  // time string must comply with ISO 8601
  var timeStamp = new Date(string),
  current = new Date(),
  locale = "en-us",
  day = timeStamp.getDate(),
  month = timeStamp.toLocaleString(locale, { month: "long" }),
  diffTime = new Date((timeStamp.getTime() - current.getTime()));

  if ((current.getTime() - timeStamp.getTime()) > 86400000)
    return (month + " " + day);
  else if (diffTime.getHours() > 1 && diffTime.getHours() < 24)
    return (diffTime.getHours() + " hours ago");
  else if (diffTime.getMinutes() && diffTime.getHours() < 1) // can getHours() = 1 and getMinutes() = 0
    return (diffTime.getMinutes() + " minutes ago");
  else
    return (diffTime.getSeconds() + " seconds ago");

}

export var API = {
      addQuestion: '/api/add_question',
      addAnswer: '/api/add_answer',
      delQuestion: '/api/del_question',
      delAnswer: '/api/del_answer',
      saveQuestion: '/api/save_question',
      unsaveQuestion: '/api/unsave_question',
      upvote: '/api/qa_upvote',
      autoComplete: '/api/autocomplete',
      userRelevantAnswers: '/api/user/relevant_answers',
      userUnansweredQuestions: '/api/user/unanswered_questions',
      userSavedQuestions: '/api/user/saved_questions',
      userSavedCourses: '/api/user/courses/saved',
      userSavedAdvice: '/api/user/advice/saved',
      userCompletedCourses: '/api/user/courses/completed',
      userQuestions: '/api/user/questions',
      userAnswers: '/api/user/answers',
      courseQuestions: (subject, number) => `/api/course/${subject}/${number}/questions`
    }
export function loadSassVariables() {
      if(sassVariables) {
        return;
      }
      var callback = function(resp) {
        sassVariables = JSON.parse(resp);
      };
      getWithCallback('/static/style/variables.json', callback.bind(this));
  }

export function getWithCallback(endpoint, callback) {
      var xhr = requestWithCallback(callback);
      xhr.open('GET', endpoint);
      xhr.send();
    }

export var GE_CATEGORY_ORDER = ['Topical Breadth', 'Core Literacies'];
export function termCodeFromArr(term) {
      return term[0] +  '' + term[1];
    }
export function formatDate(date) {
    var cts =  new Date(date);
    var month = ("0" + cts.getMonth()).slice(-2);
    var day = ("0" + cts.getDate()).slice(-2);
    return cts.getFullYear() + '-' + month + '-' + day +
              ' ' + cts.getHours() + ':' + cts.getMinutes();
  }
export function refreshWithNewParam(key, value) {
      var params = getUrlParameters();
      params[key] = value;
      var current_url = [location.protocol, '//', location.host, location.pathname].join('');
      var params_plus_preserved = $.param(params).replace(new RegExp('%2B', 'g'), '+');
      window.location = current_url + '?' + params_plus_preserved;
    }
export function searchUrlForText(text) {
      return [location.protocol, '//', location.host, '/search', '?q=', encodeURIComponent(text).replace('%20', '+')].join('');
    }
export var indefiniteArticleByLetter = {
      'A': 'an',
      'B': 'a',
      'C': 'a',
      'D': 'a',
      'F': 'an',
      'P': 'a',
      'N': 'a'
}

export function getUrlParameters() {
      var vars = {}, hash;
      var hashes = window.location.href.slice(window.location.href.indexOf('?') + 1).split('&');
      for(var i = 0; i < hashes.length; i++)
      {
          hash = hashes[i].split('=');
          vars[hash[0]] = decodeURIComponent(hash[1]).replace('+', ' ');
      }
      return vars;
}

export function addCourse(callback) {
      endpoint = '/api/add_course';
      var form_data = new FormData();
      form_data.append('user_id', window.USER_META['id']);
      form_data.append('subject', window.COURSE['subject']);
      form_data.append('number', window.COURSE['number']);
      form_data.append('title', window.COURSE['title']);
      form_data.append('term_year', window.COURSE['term_year']);
      form_data.append('term_month', window.COURSE['term_month']);

      postFormData(endpoint, form_data, callback);
    }
export function delCourse(callback) {
      endpoint = '/api/del_course';
      var form_data = new FormData();
      form_data.append('user_id', window.USER_META['id']);
      form_data.append('subject', window.COURSE['subject']);
      form_data.append('number', window.COURSE['number']);
      form_data.append('title', window.COURSE['title']);
      form_data.append('term_year', window.COURSE['term_year']);
      form_data.append('term_month', window.COURSE['term_month']);
      postFormData(endpoint, form_data, callback);
    }
export function addQuestion(response, callback) {
      var form_data = new FormData();
      var question = null;
      form_data.append('subject', window.COURSE['subject']);
      form_data.append('number', window.COURSE['number']);
      form_data.append('term_year', window.COURSE['term_year']);
      form_data.append('term_month', window.COURSE['term_month']);
      form_data.append('question', response);
      postFormData(API.addQuestion, form_data, callback);
    }
export function addQuestionWithParams(response, subject, number, term_year, term_month, callback) {
      var form_data = new FormData();
      var question = null;
      form_data.append('subject', subject);
      form_data.append('number', number);
      form_data.append('term_year', term_year);
      form_data.append('term_month', term_month);
      form_data.append('question', response);
      postFormData(API.addQuestion, form_data, callback);
    }
export function delQuestion(question_id) {
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      postFormData(API.delQuestion, form_data);
    }
export function saveQuestion(question_id) {
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      form_data.append('user_id', window.USER_META['id']);
      postFormData(API.saveQuestion, form_data);
    }

export function unsaveQuestion(question_id) {
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      form_data.append('user_id', window.USER_META['id']);
      postFormData(API.unsaveQuestion, form_data);
}

export function addAnswer(answer, question_id, callback) {
      var form_data = new FormData();
      form_data.append('question_id', question_id);
      form_data.append('user_id', window.USER_META['id']);
      form_data.append('answer', answer);
      postFormData(API.addAnswer, form_data, callback);
    }
export function delAnswer(answer_id) {
      var form_data = new FormData();
      form_data.append('answer_id', answer_id);
      postFormData(API.delAnswer, form_data);
    }
export function upvote(item_id, type) {
      var form_data = new FormData();
      form_data.append('item_id', item_id);
      form_data.append('type', type);
      postFormData(API.upvote, form_data);
}

export function autoCompleteQuery(query, callback) {
  fetch(API.autoComplete + '?q=' + query)
  .then(function(resp) {
    if(resp.ok) {
      resp.text().then(callback);
    }
    else {

    }
  });
}

export function requestWithCallback(callback) {
      var xhr = new XMLHttpRequest();
      xhr.onreadystatechange = function() {
        if (xhr.readyState == XMLHttpRequest.DONE) {
          if(xhr.status != 200) {
            console.log(xhr.response);
            return;
          }
          if(callback)
            callback(xhr.response);
        }
      };
      return xhr;
    }
export function postFormData(endpoint, form_data, callback) {
      var xhr = requestWithCallback(callback);
      xhr.open('POST', endpoint);
      xhr.send(form_data);
    }

export var SaveCourse = React.createClass({
  getInitialState: function () {
    return({
      mode: this.props.initialMode
    });
  },
  addCourse: function () {
    this.setState({
      mode: true
    }, addCourse());
  },
  deleteCourse: function () {
    this.setState({
      mode: false
    }, delCourse());
  },
  render: function () {
    var currentMode;
    if (!this.state.mode)
      currentMode = (<button className = "save-course" onClick={this.addCourse}><i className="fa fa-plus" aria-hidden="true"></i>Follow</button>);
    else
      currentMode = (<button className = "delete-course" onClick={this.deleteCourse}><i className="fa fa-minus" aria-hidden="true"></i>Unfollow</button>);
    return (<div>{currentMode}</div>);
  }
});

export var AutocompleteSearch = React.createClass({
  getInitialState: function () {
    return ({
      query: '',
      results: [],
      loading: false,
    });
  },
  render: function () {
    var queryInputContainer  = (
        <div className="input-wi" id="query_input_container">
          <input className="hidden" type="submit" value=""/>
          <i className="fa fa-search"></i>
          <Autocomplete
            inputProps={{name: "q", id: "query_input_large", className: "form-input form-input-header input-small autocomplete", placeholder: "Search for a course or professor"}}
            ref="autocomplete"
            value={this.state.query}
            resize={this.state.resize}
            items={this.state.results}
            getItemValue={(item) => item.name}
            onSelect={(value, item) => {
              this.setState({ value, results: [ item ] })
            }}
            onChange={(event, value) => {
              this.setState({ query: event.target.value })
              this.setState({ value, loading: true })
              autoCompleteQuery(value, (items) => {
                this.setState({ results: JSON.parse(items), loading: false })
              })
            }}
            renderItem={(item, isHighlighted) => (
              <div
                key={item.key}
                id={item.key}
                className="autocomplete-item"><a href={item.url}><div className={item.type}><p>{item.type}</p></div>
                <span dangerouslySetInnerHTML={{__html: item.name}}></span></a></div>
            )}
          />
        </div>);

    return (
      <div className = "questionLauncherContainer">
        {queryInputContainer}
      </div>);
  }
});

export var Question = React.createClass ({
  getInitialState: function () {
    return ({
      isDeleted: this.props.deleted,
      votes: this.props.votes,
      userAnswered: this.props.userAnswered,
      userVoted: this.props.user_voted,
      responseBoxIsShown: false,
      answerdata: this.props.answers,
      answercount: this.props.answers.length,
      isSaved: this.props.is_saved,
    })

  },
  getDefaultProps: function () {
    return ({
      deleteQuestion: (question) => {
        question.setState({
          isDeleted: true
        }, delQuestion(question.props.id));
      },
      hideSave: false
    })
  },
  voteQuestion: function () {
    if (!this.state.userVoted) {
      this.setState({
        userVoted: true,
        votes: ++this.state.votes
      });

      upvote(this.props.id, 'question');
    }
  },
  deleteAnswer: function (id) {
    var currentdata = this.state.answerdata;
    this.setState({
      answerdata: update.deleteItem(currentdata, id),
      answercount: --this.state.answercount,
      userAnswered: false
    }, delAnswer(id));
  },
  saveCurrentQuestion: function (id) {
    if(this.state.isSaved) {
      unsaveQuestion(this.props.id)
      this.setState({isSaved: false})
    } else {
      saveQuestion(this.props.id);
      this.setState({isSaved: true})
    }
  },
  voteAnswer: function (id) {
    var currentdata = this.state.answerdata;
    var currentanswer = update.fetchAnswerById(currentdata, id);
    if (!currentanswer.user_voted) {
      this.setState({
        answerdata: update.voteAnswer(window.USER, currentdata, id)
      }, upvote(id, 'answer'));
    }
  },
  toggleResponseBox: function () {
    if (!this.state.userAnswered) {
      this.setState({
        responseBoxIsShown: !this.state.responseBoxIsShown,
      });
    }
  },
  submitAnswer: function (answer) {
    if (answer) {
      addAnswer(answer, this.props.id, (payload) => {
        var jsnpayload = JSON.parse(payload);
        var answerobject = update.constructAnswer(window.USER_META, answer, window.COURSE, jsnpayload['answer_id'], this.props.id);
        var newanswerdata = update.addItem(this.state.answerdata, answerobject);
        this.setState({
          answerdata: newanswerdata
        }, this.setState({
          answercount: ++this.state.answercount,
          userAnswered: true,
          responseBoxIsShown: false
        }));
      });
    }

  },
  saveAnswer: function () {

  },
  buildAnswerSlug: function (answers) {
    var answersList = [];
    answers.forEach(answer => {
      answer.deleteAnswer = this.deleteAnswer;
      answer.saveAnswer = this.saveAnswer;
      answer.voteAnswer = this.voteAnswer;
      answer.voteText = update.mapElementTextToState('userVoted', answer.userVoted);
      answersList.push(<Answer key = {this.props.id} {...answer} />);
    });

    return (answersList);
  },
  render: function () {
    var question, owner;
    var replyText = update.mapElementTextToState('reply', this.state.userAnswered, this.state.responseBoxIsShown);
    var voteText = update.mapElementTextToState('userVoted', this.state.userVoted);
    var saveText = update.mapElementTextToState('isSaved', this.state.isSaved);

    var saveGraphic = (this.state.isSaved) ? (<i className="fa fa-bookmark fa-2x" aria-hidden="true"></i>) : (<i className="fa fa-bookmark-o fa-2x" aria-hidden="true"></i>)


    var deleteQuestion, saveQuestion, responseBox, voteQuestion, replyQuestion, answers, questionAnswers;

    if(this.state.answerdata.length > 0) {
      if (Array.isArray(this.state.answerdata))
        answers = this.buildAnswerSlug(this.state.answerdata);
        questionAnswers = (<div className="question-answers">{ answers }</div>)
    }

    if (!window.USER_META) {
      replyQuestion = (<a href = {'/'}><button className="btn btn-primary btn-reply" type="button">{ replyText }</button></a>);
      //saveQuestion = (<a href = {'/'}><button className="btn btn-link btn-save" type="button">{ saveText }</button></a>);
    }
    if (!this.props.is_owner) {
      replyQuestion = (<button className="btn btn-reply btn-green" type="button" onClick={this.toggleResponseBox}>{ replyText }</button>);
    }
    if (!this.props.hideSave && !this.props.is_owner) {
      //saveQuestion = (<button className="btn btn-link btn-save" type="button" onClick={this.saveCurrentQuestion}>{ saveGraphic }</button>);
    }
    if (this.props.is_owner && this.props.showBadges)
      //owner = (<span className="btn btn-owner" type="button">By me</span>)

    if (this.props.is_owner)
      deleteQuestion = (<button className="btn btn-link btn-delete" style = {{padding: 0 + 'px'}} type="button" onClick={this.props.deleteQuestion.bind(null, this)}>Delete</button>);
    if (this.props.votable && window.USER_META && this.props.user_id !== window.USER_META['id'])
      voteQuestion = (<button className="btn btn-link btn-vote" type="button" onClick={this.voteQuestion}>{ voteText }</button>);
    if (this.state.responseBoxIsShown) {
      if (this.props.deleteAnswerAfterRespond)
        responseBox = (<Response type = {'question'} sendResponse={this.props.deleteAnswerAfterRespond.bind(null, this.props.id, this)} />);
      else
        responseBox = (<Response type = {'question'} sendResponse={this.submitAnswer} />);
    }

    if (!this.state.isDeleted)
      question = (
        <div className="question">
          <div className="question-notes">
            <span className="course-code">{this.props.subject} {this.props.number}</span><span className="dot"></span>
            <span className="time">{prettyTimeStamp(this.props.timestamp)}</span><span className="dot"></span>
            <span className="vote-count">{this.state.votes} Votes</span><span className="dot"></span>
            <span className="answer-count">{this.state.answercount} Answers</span>
          </div>
          <div className="question-title"><span>{this.props.question}</span></div>
          { responseBox }
          <div className="question-actions" style = {(this.state.responseBoxIsShown) ? {top: 15 + 'px', zIndex: 10, paddingBottom: 10 + "px"} : {}}>
            { replyQuestion }
            { voteQuestion }
            { deleteQuestion }
          </div>
          { questionAnswers }
        </div>
      );

    return (<div className="question-wrapper">{ question }</div>);
  }
});

export var Answer = React.createClass({
  render: function () {
    var deleteAnswer, saveAnswer, voteAnswer;
    if (this.props.is_owner)
      deleteAnswer = (<div><span className="dot"></span><button className="btn btn-link btn-delete" type="button" onClick={this.props.deleteAnswer.bind(null, this.props.id)}>Delete</button></div>);
    if (!(this.props.is_owner)) {
      saveAnswer = (<div><span className="dot"></span><button className="btn btn-link btn-save" type="button" onClick={this.props.saveAnswer.bind(null, this.props.id)}>Save</button></div>);
      voteAnswer = (<div><span className="dot"></span><button className="btn btn-gray btn-vote" type="button" onClick={this.props.voteAnswer.bind(null, this.props.id)}>{ this.props.voteText }</button></div>);
    }
    return (
        <li className="answer">
            <div className="answer-user">
                <div className="user-info">
                    <p className="answer-post"><span className="name">{this.props.answerer}</span>{this.props.answer}</p>
                </div>
                <div className="user-notes">
                    <span className="time">{prettyTimeStamp(this.props.timestamp)}</span>
                    <span className="dot"></span><span className="vote-count">{this.props.votes} Votes</span>
                    { voteAnswer }
                    { saveAnswer }
                    { deleteAnswer }
                </div>
            </div>
        </li>
    )
  }
});

export var SingleAnswer = React.createClass({
  getInitialState: function () {
    var answer = this.fetchAnswer();
    return ({
      isDeleted: answer.deleted,
      votes: answer.votes,
      userVoted: answer.user_voted,
      endorsements: answer.endorsements
    });
  },
  fetchAnswer: function () {
    var answer = update.fetchAnswerById(this.props.question.answers, this.props.answerId);
    return (answer);
  },
  voteAnswer: function (id) {
    if (!this.state.userVoted) {
      this.setState({
        votes: ++this.props.answer.votes,
        userVoted: true
      });

    if (window.USER_META['role'] !== 'student')
      this.setState({
        endorsements: this.state.endorsements.concat(window.USER['name'])
      });
      upvote(id, 'answer');
    }
  },
  saveAnswer: function (id) {

  },
  deleteAnswer: function (id) {

  },
  buildAnswer: function () {
    var answer = this.fetchAnswer();
    answer.saveAnswer = this.saveAnswer;
    answer.voteAnswer = this.voteAnswer;
    answer.deleteAnswer = this.deleteAnswer;
    answer.major = 'Design';
    return (<Answer {...answer}/>);
  },
  render: function () {
    var answer = this.buildAnswer();
    return (
      <div className="question answer">
        <div className="question-notes"><span className="course-code">{this.props.question.subject} {this.props.question.number}</span><span className="dot"></span>{this.props.question.answer_count} answer</div>
        <div className="question-title"><span>{ this.props.question.question }</span></div>
        <div className="question-answers">
          { answer }
        </div>
      </div>
    )
  }
});

export var SingleQuestion = React.createClass({
  render: function () {
    var dummyAnswer;
    if (!this.props.answerCount)
      dummyAnswer = (<Dummy type = {'singleAnswer'} />)
    return (
      <div>
        <Question {...this.props}/>
        { dummyAnswer }
      </div>
    );
  }
});

export var RelatedQuestion = React.createClass({
  render: function () {
    return (
      <div className="question">
        <a href = {this.props.url}><div>{this.props.question}</div></a>
      </div>
    );
  }
});


export var Response = React.createClass({
  getDefaultProps: function () {
    return ({
      sendResponse: function () {
      }
    });
  },
  getInitialState: function () {
    return ({
      response: '',
      wordcount: 500
    })
  },
  enterToSubmit: function (e) {
    if (e.keyCode === 13 && /\S/.test(this.state.response)) {
      this.props.sendResponse(this.state.response);
      return;
    }
  },
  setResponse: function (e) {
    this.setState({
      wordcount: 500 - e.refs.formInputText.innerText.replace(/ /g,"").length
    });

    if (e.refs.formInputText.innerText) {
      this.setState({
        response: e.refs.formInputText.innerText,
      });
    }
  },
  render: function () {
    var wc = this.state.wordcount;
    var wcClass = update.determineWordCountClass(this.state.wordcount);
    return (
      <div className={(this.props.type === 'question') ? "question-reply" : "advice-reply"}>
          <form>
            <div className = "advice-form-input" contentEditable="true" onKeyDown={this.enterToSubmit} ref="formInputText" onInput={this.setResponse.bind(null, this)} placeholder = {(this.props.type === 'question') ? "Add an answer..." : (this.props.type === 'question_ask') ? "Ask a question..." : "What did you think about this class?"} maxLength="500" autoFocus={this.props.autoFocus}></div>
            {
              (this.props.type === 'question') ?
              (<div className="reply-actions">
              <div className = "wc-container"><h6 className="wc-style" style={wcClass}>{ wc }</h6></div>
              </div>)
              :
              (null)
            }
          </form>
      </div>
    )
  }
});

export var PaginatedQuestions = React.createClass({
  propTypes: {
    questionApiFunc: React.PropTypes.func // questionApiFunc will receive parameters:
                        // (1) page number (int)
                        // (2) sort type (one of 'recent', 'votes', 'answers')
                        // (3) callback accepting the API response as an array of questions
                        // See fetchQuestionsWithCallback for the calling code
  },
  getInitialState: function () {
    return ({
      filter: 'all',
      sort: 'recent'
    });
  },
  changeFilter: function (event) {
    this.setState({
      filter: event.target.value
    });
  },
  changeSort: function (event) {
    this.setState({
      sort: event.target.getAttribute("value")
    });
  },
  fetchQuestionsWithCallback: function(page, callback) {
    this.props.questionApiFunc(page, this.state.sort, (questions) => {
      var components = questions.map((question) =>
          <Question key={createReactRootIndex()} {...question} hasSkip={false} deleteQuestion={this.delete} hideSave = {this.props.hideSave} showBadges = {this.props.showBadges}/>
      );
      callback(components)
    })
  },
  renderQuestions: function () {
    var components = (<GenericBlock
        column_size = {12}
        columns = {1}
        header = {'Questions'}
        id = {'questions'}
        fetchComponentsWithCallback = {this.fetchQuestionsWithCallback}
        caption = {'Questions about this class'}
        type = {'questions'}
        key={createReactRootIndex()}
    />);
    return (components);
  },
  render: function () {
    var questions = this.renderQuestions();
    return (
      <div>
        <section>
            <div>
              <section>
                  <div className = "page-filter-questions">
                    <div className = "filter-select-container">
                      <div className = "tabs-sort">
                        <li value = "recent" id = "recent" className={(this.state.sort === 'recent' ? 'selected' : null)} onClick={this.changeSort}>recent</li>
                        <li value = "votes" id = "votes" className={(this.state.sort === 'votes' ? 'selected' : null)} onClick={this.changeSort}>votes</li>
                      </div>
                    </div>
                  </div>
              </section>
              <div>
                { questions }
              </div>
            </div>
          </section>
      </div>
    )
  }
});

export var Dummy = React.createClass({
  render: function () {
    var icn, dummy_text;
    if (this.props.type === 'course') {
      icn = (<i className="fa fa-inbox fa-3x" aria-hidden="true"></i>);
      dummy_text = 'No questions asked for this class'
    } else {
      icn = (<i className="fa fa-magic fa-3x" aria-hidden="true"></i>)
      dummy_text = 'Add an answer!'
    }

    return (
      <div className='ask_question_blank'>
          <div className = 'circle-radius'>
            { icn }
          </div>
          <br></br>
          <h4>{ dummy_text }</h4>
      </div>
    )
  }
});

export var PaginatedAdvice = React.createClass({
  propTypes: {
    adviceApiFunc: React.PropTypes.func // questionApiFunc will receive parameters:
                        // (1) page number (int)
                        // (2) sort type (one of 'recent', 'votes', 'answers')
                        // (3) callback accepting the API response as an array of questions
                        // See fetchQuestionsWithCallback for the calling code
  },
  delete: function () {
  },
  fetchAdviceWithCallback: function(page, callback) {
    this.props.adviceApiFunc(page, (advice) => {
      var components = advice.map((perAdvice) =>
          <Advice key={createReactRootIndex()} {...perAdvice} deleteAdvice={this.delete}/>
      );
      callback(components)
    })
  },
  renderAdvice: function () {
    var components = (<GenericBlock
        column_size = {12}
        columns = {1}
        header = {'Advice'}
        id = {'advice'}
        fetchComponentsWithCallback={this.fetchAdviceWithCallback}
        caption = {'Advice for this course'}
        type = {'advices'}
        key={createReactRootIndex()}
      />);
    return (components);
  },
  render: function () {
    var advice = this.renderAdvice();
    return (
      <div>
        <section>
            <div>
              <section></section>
              <div>
                { advice }
              </div>
            </div>
          </section>
      </div>
    )
  }
});

export var Advice = React.createClass({
  getDefaultProps: function () {
    return ({
      advice: null,
      subject: null,
      number: null,
      title: null,
      deleteAdvice: (advice) => {
        advice.setState({
          isDeleted: true
        }/*delQuestion(question.props.id)*/);
      }
    })
  },
  render: function () {
    return (
      <div className="question">
          <div className="question-notes">
            <span className="course-code">{this.props.subject} {this.props.number}</span><span className="dot"></span>
            <span className="course-code">{this.props.title}</span>
          </div>
          <p>{this.props.advice}</p>
      </div>
    );
  }
});

export var PaginatedNotifications = React.createClass({
  propTypes: {
    notificationApiFunc: React.PropTypes.func // questionApiFunc will receive parameters:
                        // (1) page number (int)
                        // (2) sort type (one of 'recent', 'votes', 'answers')
                        // (3) callback accepting the API response as an array of questions
                        // See fetchQuestionsWithCallback for the calling code
  },
  fetchNotificationWithCallback: function(page, callback) {
    this.props.notificationApiFunc((notifications) => {
      var components = notifications.map((notification) =>
          <Notification key={createReactRootIndex()} {...notification} />
      );
      callback(components)
    }, page);
  },
  renderNotifications: function () {
    var Notifications = (<GenericBlock
          column_size = {12}
          columns = {1}
          header = {'Notifications'}
          id = {'notifications'}
          caption = {'Updates about your content'}
          fetchComponentsWithCallback={this.fetchNotificationWithCallback}
          type = {'notifications'}
          key={createReactRootIndex()}
    />);

    return (Notifications);
  },
  render: function () {
    var notification_list = this.renderNotifications();
    return (
      <div className = "notification-wrapper">
        <p className="course-header-profile">Notifications</p>
        <div className = "column-12 question">
          { notification_list }
        </div>
      </div>
    )
  }
});

export var Notification = React.createClass({
  getInitialState: function () {
    return ({
      isRead: false
    })
  },
  setIsRead: function () {
    this.setState({
      isRead: true
    })
  },
  render: function () {
    return (
      <div className = {(this.state.isRead) ? "column-12" : "column-12 notification_unread"} onClick={this.setIsRead}>
        <p className="notification-detail">{this.props.notification}</p>
        <p className="notification-timestamp">{this.props.timestamp}</p>
      </div>
      );
  }
});

export var CourseBlock = React.createClass({
  render: function () {
    var courses = [];
    return (
        <li key={this.props.index} className = {"course-cell column-" + this.props.column_size/this.props.columns}>
              <p className = "column-2">{this.props.index+1}.</p>
              <div className = "column-10">
                <p>{this.props.subject}{this.props.number}</p>
                <span>{this.props.title}</span>
              </div>
        </li>
    );
  }
});


loadSassVariables();
