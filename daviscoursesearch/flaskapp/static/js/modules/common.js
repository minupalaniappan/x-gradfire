import "../../../../../node_modules/babel-polyfill/dist/polyfill";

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
export function presentDefaultScreen() {
      $('#day_table').remove();
      var textContainer = document.getElementById('schedule_content');
      var scheduleText = document.getElementsByClassName('header-medium pad');
      var scheduleTextDetail = document.createElement('p');
      scheduleText[0].className = 'defaultText';
      scheduleTextDetail.textContent = 'You currently have no classes added to your calendar 😣'
      scheduleTextDetail.className = 'text-medium';
      textContainer.appendChild(scheduleTextDetail);
      $('.document_wrapper').remove();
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
export function headerDropdown() {
      $('#calendar_dropdown > a').click(function(e) {
          // Only show dropdown at size > medium
          if(sassVariables
            && document.documentElement.clientWidth > parseInt(sassVariables['medium-width'])) {
            e.stopPropagation();
            $( "#schedule_container" ).toggle();
            return false;
          }
      }.bind(this));
      $(document).click(function(e) {
          if(!$(e.target).parents('#schedule_container').length) {
            $('#schedule_container').fadeOut();
          }
      });
    }
export function addCourse(course_id, callback) {
      endpoint = '/api/add_course';
      var form_data = new FormData();
      form_data.append('course_id', course_id);
      //form_data.append('user_id', window.USER_META['id']);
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
      postFormData(API.addAnswer, form_data);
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

export var MetaData = React.createClass({
  getInitialState: function () {
    var votes = this.props.votes;
    if (votes === null)
      votes = 0;
    return ({
      votes: votes
    });
  },
  render: function () {
    var cdate = formatDate(this.props.timestamp);
    if (this.props.isQuestion) {
      var totalAnswers = (<span className="answer-count">{this.props.answerCount} Answers</span>);
      var extraDot = (<span className="dot"></span>);
    }
    return (
      <div className="question-notes">
          <span className="course-code">{this.props.subject} {this.props.number}</span><span className="dot"></span>
          <a href = {this.props.url}><span className="time">{cdate}</span></a><span className="dot"></span>
          <span className="vote-count">{this.state.votes} Votes</span>{ extraDot } { totalAnswers }
      </div>
    )
  }
});

export var QuestionBar = React.createClass ({
  getInitialState: function () {
    return ({
      text: 'REPLY',
      hasAnswered: this.props.userAnswered
    })
  },
  render: function () {
    var skip, reply, vote, del;
    var voteprops = {
      id: this.props.qid,
      vote: this.props.vote,
      hasVoted: this.props.hasVoted
    }
    var delprops = {
      userid: this.props.userid,
      delete: this.props.delete,
      userid: this.props.userid
    }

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
        { skip }
        { del }
        <button className="btn btn-icon btn-link btn-save" type="button"><i className="fa fa-star-o"></i></button>
      </div>
    )
  }
});

export var OwnerBar = React.createClass ({
  render: function () {
    var del;
    if (this.props.userid === window.USER_META['id']) {
      del = (<button className="btn btn-link" onClick={() => this.props.delete()}>DELETE</button>);
    } else {
      del = (null);
    }
    return (
      del
    );
  }
});

export var VoteBar = React.createClass ({
  getInitialState: function () {
    return ({
      voted: this.props.hasVoted,
      text: this.fetchvotetext(this.props.hasVoted)
    })
  },
  fetchvotetext: function (flag) {
    if(flag)
      return ('VOTED');
    return ('VOTE')
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    vote = (<button className="btn btn-gray btn-vote" type="button" onClick={() => this.props.vote()}>{ this.state.text }</button>)
    return(
      <button className="btn btn-gray btn-vote" type="button" onClick={() => this.props.vote()}>{ this.state.text }</button>
    )
  }
});

export var AnswerHeader = React.createClass({
  determineBadge: function () {
    if (this.props.role !== 'student')
      return true
    return false
  },
  render: function () {
    var displayNone = {
      display: 'none'
    }
    return (
      <div className="answer-user">
          <div className="user-image"></div>
          <div className="user-info">
              <span className="name">{this.props.contributor}</span>&nbsp;-&nbsp;<span className="major">Design</span>
              <span className="dot"></span>
              <p style = {this.determineBadge() ? displayNone : {}}>Verified</p>
              <a href = {this.props.url}><span className="time">{this.props.timestamp}</span></a>
          </div>
      </div>
    )
  }
});

export var Answer = React.createClass({
  getInitialState: function () {
    return ({
      isShown: true
    })
  },
  vote: function () {
    var ref = this;
    var metaElem = ref.children[0];
    var voteElem = ref.children[4];
    voteElem.setState({
      voted: true,
      text: voteElem.fetchvotetext(true)
    });
    metaElem.setState({
      votes: metaElem.state.votes + 1
    });
  },
  delete: function () {
    var ref = this;
    console.log('delete');
    ref.setState({
      isShown: false
    })
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    var headerprops = {
      contributor: this.props.contributor,
      role: this.props.role,
      timestamp: this.props.timestamp,
      url: this.props.url
    }
    var delprops = {
      userid: this.props.userid,
      delete: this.delete,
      userid: this.props.userid
    }
    var voteprops = {
      id: this.props.cid,
      vote: this.vote,
      hasVoted: this.props.hasVoted
    }
    var answerheader = (<AnswerHeader {...headerprops}/>);
    var answercontent = (<div className="answer-post"><p>{this.props.answer}</p></div>);
    var del = (<OwnerBar {...delprops}/>);
    var vote = (<VoteBar {...voteprops}/>);
    return (
      <li className="question answer" ref = {this.props.cid} style={(!this.state.isShown) ? displayNone : {}}>
        { answerheader }
        { answercontent }
        { del }
        { vote }
      </li>
    )
  }
});

export var SingleAnswer = React.createClass({
  getInitialState: function () {
    return ({
      isShown: true
    })
  },
  vote: function () {
    var ref = this;
    var metaElem = ref.refs['meta'];
    var voteElem = ref.refs['vote'];
    voteElem.setState({
      voted: true,
      text: voteElem.fetchvotetext(true)
    });
    metaElem.setState({
      votes: metaElem.state.votes + 1
    });
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    var headerprops = {
      votes: this.props.votes,
      isQuestion: false,
      answerCount: null,
      subject: this.props.subject,
      number: this.props.number,
      timestamp: this.props.timestamp,
    }
    var answerheaderprops = {
      contributor: this.props.contributor,
      role: this.props.role,
      timestamp: this.props.commenttimestamp,
      url: this.props.url
    }
    var voteprops = {
      id: this.props.cid,
      vote: this.vote,
      hasVoted: this.props.hasVoted
    }
    var header = (<MetaData ref = {'meta'} {...headerprops}/>);
    var questioncontent = (<div className="question-title"><span>{this.props.question}</span></div>);
    var answercontent = (<div className="answer-post"><p>{this.props.answer}</p></div>);
    var answerheader = (<AnswerHeader {...answerheaderprops}/>);
    var vote = (<VoteBar ref = {'vote'} {...voteprops}/>);
    return (
      <div ref = {this.props.cid} style={(!this.state.isShown) ? displayNone : {}}>
        { questioncontent }
        { header }
        { answerheader }
        { answercontent }
        <a className="btn btn-light-blue btn-small" href="#">READ MORE</a>
        { vote }
      </div>
    )
  }
});

export var Question = React.createClass ({
  getInitialState: function () {
    return ({
      isShown: true,
      answer: null
    })
  },
  determineReplyText: function (text) {
    if (text === 'REPLY')
      return ('CLOSE');
    return ('REPLY')
  },
  reply: function () {
    var responseBox = this.refs['response'];
    var replybtn = this.refs['actionbar'];
    if(!replybtn.state.hasAnswered) {
      var currentText = replybtn.state.text;
      responseBox.setState({
        isShown: !responseBox.state.isShown
      });
      replybtn.setState({
        text: this.determineReplyText(currentText)
      });
    }
  },
  skip: function () {
    this.setState({
      isShown: false
    });
  },
  vote: function () {
    var metaElem = this.refs['meta'];
    var voteElem = this.refs['actionbar'].refs['vote'];
    if (!voteElem.state.voted) {
      voteElem.setState({
        voted: true,
        text: voteElem.fetchvotetext(true)
      });
      metaElem.setState({
        votes: metaElem.state.votes + 1
      });
    }
  },
  delete: function () {
    delQuestion(this.props.qid);
    this.setState({
      isShown: false
    });
  },
  addAnswerHandler: function (content) {
    var replybtn = this.refs['actionbar'];
    var response = this.refs['response'];
    /* API CALL */
    addAnswer(response.state.response, this.props.qid);

    if (response.state.response) {
      replybtn.setState({
        text: 'Replied!',
        hasAnswered: true
      });
      response.setState({
        isShown: false
      });
    }
    if (this.props.addToDOM)
      this.placeAnswerToThread(response.state.response);
  },
  placeAnswerToThread: function (response) {
    var answerprop = {
      votes: 0,
      timestamp: prettyDateAndTime(),
      contributor: window.USER_META['name'],
      role: window.USER_META['role'],
      cid: 0,
      userid: window.USER_META['id'],
      hasVoted: false,
     answer: response,
      url: ""
    }
    var currentAnswerList = this.state.answers;
    currentAnswerList.push(<Answer {...answerprop} />);
    this.setState({
      answers: currentAnswerList
    })
  },
  renderAnswers: function (answerdata) {
    var answers = [];
    if (Object.keys(answerdata).length !== 0 && this.props.answers) {
      answerdata.forEach(function (answer) {
        var answerprop = {
          votes: answer['votes'],
          timestamp: answer['timestamp'],
          contributor: answer['answerer'],
          role: answer['role_desc'],
          cid: answer['id'],
          userid: answer['user_id'],
          hasVoted: answer['user_voted'],
          answer: answer['answer'],
          url: answer['url']
        }
        answers.push(<Answer {...answerprop} />);
      })
    }
    return (answers);
  },
  componentWillMount: function () {
    var reactelems = this.renderAnswers(this.props.answers);
    this.setState({
      answers: reactelems
     });
  },
  render: function () {
    var respondFunc = this.addAnswerHandler;
    var headerprops = {
      votes: this.props.votes,
      isQuestion: true,
      answerCount: this.props.count,
      subject: this.props.subject,
      number: this.props.number,
      timestamp: this.props.timestamp,
      url: this.props.url
    }
    var questionbarprops = {
      userAnswered: this.props.userAnswered,
      hasSkip: this.props.hasSkip,
      reply: this.reply,
      skip: this.skip,
      id: this.props.qid,
      hasVoted: this.props.hasVoted,
      userid: this.props.userid,
      vote: this.vote,
      delete: this.delete
    }
    var responseprops = {
      id: this.props.qid,
      sendResponse: respondFunc
    }
    var header = (<MetaData ref = {'meta'} {...headerprops}/>);
    var question = (<div className="question-title"><span>{this.props.question}</span></div>);
    var actionbar = (<QuestionBar ref = {'actionbar'} {...questionbarprops}/>);
    var response = (<Response ref = {'response'} {...responseprops} />);
    var displayNone = {
      display: 'none'
    }
    var answers = [];
    var answerdata = this.props.answers;

    if (Object.keys(answerdata).length !== 0 && this.props.answers) {
      answerdata.forEach(function (answer) {
        var answerprop = {
          votes: answer['votes'],
          timestamp: answer['timestamp'],
          contributor: answer['answerer'],
          role: answer['role_desc'],
          cid: answer['id'],
          userid: answer['user_id'],
          hasVoted: answer['user_voted'],
          answer: answer['answer'],
          url: answer['url']
        }
        answers.push(<Answer {...answerprop} />);
      })
    }
    return (
      <div className="question" ref = {this.props.qid} style={(!this.state.isShown) ? displayNone : {}}>
        { header }
        { question }
        { actionbar }
        { response }
        { this.state.answer }
        <div ref = {'answerlist'}>
          { this.state.answers }
        </div>
      </div>
    )
  }
});

export var Response = React.createClass({
  getInitialState: function () {
    return({
      response: '',
      isShown: false
    })
  },
  setResponse: function (e) {
    this.setState({
      response: e.target.value,
    });
  },
  sendResponseHandler: function(e) {
    this.props.sendResponse(e);
    this.state.response = '';
    this.refs.formInputText.value = '';
  },
  render: function () {
    let displayNone = {
      display: 'none'
    };
    return (
      <div className="question-reply" style={(!this.state.isShown) ? displayNone : {}} ref = {this.props.id}>
          <form>
            <textarea className="form-input" ref="formInputText" placeholder="Enter your response" onChange={this.setResponse}></textarea>
            <div className="reply-actions">
              <button className="btn btn-primary btn-submit-reply" type="button" onClick = {() => this.sendResponseHandler(this.state.response)}>SUBMIT</button>
            </div>
          </form>
      </div>
    )
  }
});

loadSassVariables();
