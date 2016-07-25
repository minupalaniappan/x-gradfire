import "../../../../../node_modules/babel-polyfill/dist/polyfill";
import * as unpacker from 'unpacker'

var sassVariables;

var GLOBAL_MOUNT_POINT_MAX = Math.pow(2, 53);

export function createReactRootIndex () {
    return Math.ceil(Math.random() * GLOBAL_MOUNT_POINT_MAX);
  }

export function prettyDateAndTime() {
    var now = new Date();
    return [(now.getMonth() + 1), now.getDate(), now.getFullYear()].join('/');
  }

export var API = {
      addQuestion: '/api/add_question',
      addAnswer: '/api/add_answer',
      delQuestion: '/api/del_question',
      delAnswer: '/api/del_answer',
      upvote: '/api/qa_upvote'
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
      return term[0] + '' + term[1];
    }
export function formatDate(date) {
    var cts = new Date(date);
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
export function addCourse(course_id, callback) {
      endpoint = '/api/add_course';
      var form_data = new FormData();
      form_data.append('course_id', course_id);
      postFormData(endpoint, form_data, callback);
    }
export function delCourse(course_id, callback) {
      endpoint = '/api/del_course';
      var form_data = new FormData();
      form_data.append('course_id', course_id);
      //form_data.append('user_id', window.USER_META['id']);
      postFormData(endpoint, form_data, callback);
    }
export function addQuestion(question) {
      var form_data = new FormData();
      //console.log("Adding question");
      form_data.append('subject', window.COURSE['subject']);
      form_data.append('number', window.COURSE['number']);
      form_data.append('term_year', window.COURSE['term_year']);
      form_data.append('term_month', window.COURSE['term_month']);
      form_data.append('question', question);
      //form_data.append('user_id', window.USER_META['id']);
      postFormData(API.addQuestion, form_data);
    }
export function delQuestion(question_id) {
      var form_data = new FormData();
      //console.log("Delete question");
      form_data.append('question_id', question_id);
      //form_data.append('user_id', window.USER_META['id']);
      postFormData(API.delQuestion, form_data);
    }
export function addAnswer(answer, question_id) {
      var form_data = new FormData();
      //console.log("Adding answer");
      form_data.append('answer', answer);
      form_data.append('question_id', question_id);
      //form_data.append('user_id', window.USER_META['id']);
      postFormData(API.addAnswer, form_data);
    }
export function delAnswer(question_id) {
      var form_data = new FormData();
      //console.log("Adding answer");
      form_data.append('answer', answer);
      form_data.append('question_id', question_id);
      //form_data.append('user_id', window.USER_META['id']);
      postFormData(API.delAnswer, form_data);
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

export var Question = React.createClass ({
  getInitialState: function () {
    return ({
      isDeleted: this.props.deleted,
      votes: this.props.votes,
      userAnswered: this.props.userAnswered,
      userVoted: this.props.user_voted,
      isSkipped: false,
      responseBoxIsShown: false,
    })
  },
  mapElementTextToState: function (type, state, state2) {
    switch (type) {
      case 'reply':
        if (state)
          return 'Replied';
        else if (state2)
          return 'Close';
        else
          return 'Reply';
        break;
      case 'userVoted':
        if (state)
          return 'Voted';
        return 'Vote';
        break;
      case 'isSkipped':
        if (state)
          return 'Skipped';
        return 'Skip';
        break;
      default:
        break;
    }
  },
  deleteQuestion: function () {
    this.setState({
      isDeleted: true
    }, delQuestion(this.props.id));
  },
  deleteAnswer: function (id) {

<<<<<<< Updated upstream
  },
  skipQuestion: function () {

  },
  saveAnswer: function (id) {
=======
    if(!this.props.userAnswered)
      reply = (<button ref = {'reply'} className="btn btn-primary btn-reply" type="button" onClick={() => this.props.reply()}>{this.state.text}</button>)
    if(this.props.hasSkip)
      skip = (<button ref = {'skip'} className="btn btn-link btn-skip" type="button" onClick={() => this.props.skip()}>SKIP</button>)
    var del = (<OwnerBar {...delprops}/>);
    var vote = (<VoteBar ref = {'vote'} {...voteprops}/>);
    return (
      <div className="question-actions">
        { reply }
        { vote }
        <button className="btn btn-link btn-save" type="button">SAVE</button>
        { skip }
        { del }
      </div>
    )
  }
});

export var OwnerBar = React.createClass ({
  render: function () {
    var del;
    let displayNone = {
      display: 'none'
    };
    if (this.props.userid === window.USER_META['id']) {
      del = (<button className="btn btn-link btn-delete" onClick={() => this.props.delete()}>DELETE</button>);
    } else {
      del = (<button className="btn btn-link btn-delete" style={ displayNone } onClick={() => this.props.delete()}>DELETE</button>);
    }
    return (
      del
    );
  }
});
>>>>>>> Stashed changes

  },
  voteQuestion: function () {
    this.setState({
      userVoted: true,
      votes: ++this.state.votes
    });
  },
<<<<<<< Updated upstream
  voteAnswer: function (id) {
=======
  render: function () {
    let displayNone = {
      display: 'none'
    };
    vote = (<button className="btn btn-link btn-vote" type="button" onClick={() => this.props.vote()}>{ this.state.text }</button>)
    return(
      <button className="btn btn-link btn-vote" type="button" onClick={() => this.props.vote()}>{ this.state.text }</button>
    )
  }
});
>>>>>>> Stashed changes

  },
  toggleResponseBox: function () {
    this.setState({
      responseBoxIsShown: !this.state.responseBoxIsShown
    });
  },
  submitAnswer: function (answer) {

    if (this.props.localAnswers)
      this.props.localAnswers.push(<Answer {...props} />);

    this.setState({
      userAnswered: true,
      responseBoxIsShown: false
    }, addAnswer(answer, this.props.id));
  },
  buildAnswerSlug: function (answers) {
    var answersList = [];
    answers.forEach(answer => {
      var props = unpacker.unpackAnswer(answer);
      props.deleteAnswer = this.deleteAnswer;
      props.saveAnswer = this.saveAnswer;
      props.voteAnswer = this.voteAnswer;
      answersList.push(<Answer ref = {this.props} {...props} />);
    });

    this.props.localAnswers = answersList;
  },
  render: function () {

    this.buildAnswerSlug(this.props.answers);

    var replyText = this.mapElementTextToState('reply', this.state.userAnswered, this.state.responseBoxIsShown);
    var voteText = this.mapElementTextToState('userVoted', this.state.userVoted);
    var skipText = this.mapElementTextToState('isSkipped', this.state.isSkipped);

    var deleteQuestion, saveQuestion, responseBox, skipQuestion, voteQuestion, replyQuestion;
    if (this.props.owner)
      deleteQuestion = (<button className="btn btn-link btn-delete" type="button" onClick={this.deleteQuestion}></button>);
    if (!this.props.owner) {
      replyQuestion = (<button className="btn btn-primary btn-reply" type="button" onClick={this.toggleResponseBox}>{ replyText }</button>);
      saveQuestion = (<button className="btn btn-icon btn-link btn-save" type="button" onClick={this.saveQuestion}><i className="fa fa-star-o"></i></button>);
      skipQuestion = (<button className="btn btn-link btn-skip" type="button" onClick={this.skipQuestion}>{ skipText }</button>);
      voteQuestion = (<button className="btn btn-gray btn-vote" type="button" onClick={this.voteQuestion}>{ voteText }</button>);
    }
    if (this.state.responseBoxIsShown)
      responseBox = (<Response sendResponse={this.submitAnswer} />);

    return (
        <div>
          <div className="question-notes">
            <span className="course-code">{this.props.subject} {this.props.number}</span><span className="dot"></span>
            <a href = {this.props.url}><span className="time">{this.props.timestamp}</span></a><span className="dot"></span>
            <span className="vote-count">{this.state.votes} Votes</span><span className="dot"></span>
            <span className="answer-count">{this.state.answercount} Answers</span>
          </div>
          <div className="question-title"><span>{this.props.question}</span></div>
          <div className="question-actions">
            { replyQuestion }
            { voteQuestion }
            { skipQuestion }
            { deleteQuestion }
            { saveQuestion }
          </div>
          { responseBox }
          <div>
            { this.props.localAnswers }
          </div>
        </div>
    )
  }
});

export var Answer = React.createClass({
  render: function () {
    var deleteAnswer, saveAnswer, voteAnswer;
    if (this.props.owner)
      deleteAnswer = (<button className="btn btn-link btn-delete" type="button" onClick={this.props.deleteAnswer(this.props.id)}></button>);
    if (!this.props.owner) {
      saveAnswer = (<button className="btn btn-icon btn-link btn-save" type="button" onClick={this.props.saveAnswer(this.props.id)}><i className="fa fa-star-o"></i></button>);
      voteAnswer = (<button className="btn btn-gray btn-vote" type="button" onClick={this.props.voteAnswer(this.props.id)}>{ this.props.voteText }</button>)
    }
    return (
      <li className="question answer">
            <div className="answer-user">
              <div className="user-info">
                    <span className="name">{this.props.answerer}</span>&nbsp;-&nbsp;<span className="major">{ this.props.major }</span><span className="dot"></span>
                    <a href = {this.props.url}><span className="time">{this.props.timestamp}</span></a><span className="dot"></span>
                    <span className="vote-count">{this.props.votes} Votes</span>
              </div>
          </div>
            <div className="answer-post"><p>{this.props.answer}</p></div>
            <div className="answer-actions">
              { voteAnswer }
              { saveAnswer }
              { deleteAnswer }
            </div>
        </li>
    )
  }
});

export var SingleAnswer = React.createClass({
  getInitialState: function () {
    return ({
      isDeleted: this.props.deleted,
      votes: this.props.votes,
      userVoted: this.props.user_voted,
    })
  },
  deleteAnswer: function (id) {
    this.setState({
      isDeleted: true
    });
  },
  voteAnswer: function (id) {
    this.setState({
      votes: ++this.props.votes,
      userVoted: true
    });
  },
  saveAnswer: function (id) {

  },
  buildAnswer: function () {
    var props = {
      votes: this.state.votes,
      owner: this.props.owner,
      deleteAnswer: this.deleteAnswer,
      saveAnswer: this.saveAnswer,
      voteAnswer: this.voteAnswer,
      id: this.props.id,
      answerer: this.props.answerer,
      major: 'Design',
      url: this.props.url,
      timestamp: this.props.timestamp,
      votes: this.state.votes,
      answer: this.props.answer,
      voteText: Question.mapElementTextToState(this.state.userVoted)
    }
    return (<Answer {...props} />);
  },
  render: function () {
    var answer = this.buildAnswer();
    return (
      <div>
        <p>{this.props.subject}  {this.props.number} {this.state.answercount}</p>
        <p>{ this.props.question }</p>
        { answer }
      </div>
    )
  }
})

export var Response = React.createClass({
  setResponse: function (e) {
    this.setState({
      response: e.target.value,
    });
  },
  render: function () {
    return (
      <div className="question-reply">
          <form>
            <textarea className="form-input" ref="formInputText" placeholder="Enter your response" onChange={this.setResponse}></textarea>
            <div className="reply-actions">
              <button className="btn btn-primary btn-submit-reply" type="button" onClick = {() => this.props.sendResponse(this.state.response)}>SUBMIT</button>
            </div>
          </form>
      </div>
    )
  }
});

loadSassVariables();
