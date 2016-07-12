import "../../../../../node_modules/babel-polyfill/dist/polyfill";

var sassVariables;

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
      postFormData(endpoint, form_data, callback);
    }
export function delCourse(course_id, callback) {
      endpoint = '/api/del_course';

      var form_data = new FormData();
      form_data.append('course_id', course_id);
      postFormData(endpoint, form_data, callback);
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

export var Answer = React.createClass({
  /* props
    initialVoteCount
    voted
    questionID
    role
    subject
    number
    questionTimeStamp
    commentcontributor
    answer
    question
  */
  getInitialState: function() {
    return ({
      voteCount: this.props.commentVoteCount, //current votes for the question
      voted: this.props.voted, //has this current user voted
      isDeleted: false
    });
  },
  onDeleteQuestion: function() {
    //delete question
    //var form_data = new FormData();
    //form_data.append('answer_id', this.props.cid); //preparing to delete
    //postFormData(API.delAnswer, form_data); //deleted
    this.setState({ //the state changes, so this is where we can update the dom using the state
      isDeleted: true //isDelete turns to true realtime
    });
  },
  onVote: function() {
    //increment vote count if they are eligible to vote or have not voted
    if(window.USER_META['id'] !== this.props.userid) {
      this.setState({
        voteCount: this.state.voteCount + 1, //increment vote
        voted: true, //they have now voted
      });
      //write a new FormData with the id and type of element they voted on
      //var form_data = new FormData();
      //form_data.append('item_id', this.props.cid); //the id of the object
      //form_data.append('type', "comment"); //question or comment
      postFormData(API.upvote, form_data); //sent
    }
  },
  determineBadge: function() {
    //determine if this user should have a verified badge
    if (this.props.role !== 'student')
      return true //this means they are either a counselor or instructor
    return false //student
  },
  render: function () {
    var displayNone = {
      display: 'none'
    }
    if(this.props.userid == window.USER_META['id'])
      del = (<a onClick = {this.onDeleteQuestion}>Delete</a>);
    return (
      <li className="question answer">
          <div className="question-notes">
              <span className="course-code">{this.props.subject} {this.props.number}</span><span className="dot"></span>
              <span className="time">{this.props.questionTimeStamp}</span><span className="dot"></span>
              <span className="vote-count">{this.state.voteCount} Votes</span>
          </div>
          <div className="question-title">
              <span>{this.props.question}</span>
          </div>
          <div className="answer-user">
              <div className="user-image"></div>
              <div className="user-info">
                  <span className="name">{this.props.contributor}</span>&nbsp;-&nbsp;<span class="major">Design</span>
                  <span className="dot"></span>
                  <p style = {this.determineBadge() ? displayNone : {}} >Verified</p>
                  <span className="time">{this.props.timeStamp}</span>
              </div>
          </div>
          <div className="answer-post">
              <p>{this.props.answer}</p>
          </div>
          { del }
          <button onClick = {this.onVote} className="btn btn-gray btn-vote" type="button" style={(this.props.voted) ? displayNone : {}}>
            VOTE
          </button>
      </li>
    )
  }
});


export var Question = React.createClass({
  /*The initial state for question simply includes the
  responseCount. The flag isDeleted is automatically set to
  false at all times when generated.
  */
  getInitialState: function() {
    return ({
      answerCount: this.props.responseCount, //will change when user responds
      isDeleted: false, //currently not deleted
      voted: this.props.voted,
      voteCount: this.props.questionVoteCount,
      responseBox: false
    });
  },
  addComment: function () {
    this.setState({
      responseBox: true
    });
    console.log(this.state.responseBox);
  },
  addVote: function () {
    this.setState({
      voteCount: this.state.voteCount + 1, //increment vote
      voted: true, //they have now voted
    });
    //write a new FormData with the id and type of element they voted on
    //var form_data = new FormData();
    //form_data.append('answer_id', this.props.cid); //the id of the object
    //form_data.append('type', "comment"); //question or comment
    //postFormData(API.upvote, form_data); //sent
  },
  /* Delete the question */
  onDeleteQuestion: function() {
    //delete question
    //var form_data = new FormData();
    //form_data.append('question_id', this.props.qid); //preparing to delete
    //postFormData(API.delQuestion, form_data); //deleted
    this.setState({ //the state changes, so this is where we can update the dom using the state
      isDeleted: true //isDelete turns to true realtime
    });
  },
  /* When a comment is added, increment the total # of responses */
  onRespond: function() {
    //increment comment count
    this.setState({
      answerCount: this.state.answerCount + 1 //realtime, responseCount ups by 1
    });
  },
  render: function() {
    /* styles */
    let displayNone = { //Use this to control if you want to show comment section and response form
      display: 'none'
    };

    //properties common among questions and answers
    var question, del, reply, vote, comments, respond;

    if(this.props.userid == window.USER_META['id'])
      del = (<a onClick = {this.onDeleteQuestion}>Delete</a>);
    if(!this.props.userAnswered)
      reply = (<button className="btn btn-primary btn-reply" type="button" onClick = {this.addComment}>REPLY</button>)
    if(!this.state.voted)
      vote = (<button className="btn btn-gray btn-vote" type="button" onClick = {this.addVote}>VOTE</button>)

    var responseProps = {
      subject: this.props.subject,
      number: this.props.number,
      IMG: "",
      qid: this.props.qid,
      replyButton: this.props.showReply
    }

    if(!this.state.isDeleted) {
      var responseForm = <Respond {...responseProps} /> //response form

      //if there are more than 0 comments and we want to show comments
      if (this.props.responseCount && this.props.withComments) {
        var commentsdata = this.props.answers; //answers array
        var comments = [];
        commentsdata.forEach(function(obj){ //iterate through this array
          var commentprops = {
            subject: this.props.subject, //subject of question
            number: this.props.number, //class num of question
            question: this.props.question,
            questionTimeStamp: this.props.timestamp,
            answer: obj['answer'], //answer to the comment
            commentVoteCount: obj['votes'], //votes on the comment
            IMG: "", //profile img of the contributor to the comment
            contributor: obj['answerer'], //the name of the contributor
            userid: obj['user_id'], //commenter id
            role: obj['role'], //commenter role
            timeStamp: obj['timestamp'], //timestamp of the comment
            type: "comment", //of type comment
            voted: obj['user_voted'], //has the user voted on this comment
            cid: obj['id'], //comment id
            qid: this.props.qid //parent question id
          }
          comments.push(<Answer {...commentprops}/>);
        });
      }
      question = (
        <li className="question" style={(this.state.isDeleted) ? displayNone : {}}>
          <div className="question-notes">
              <span className="time">{this.props.timestamp}</span><span className="dot"></span>
              <span className="answer-count">{this.state.answerCount} Answers</span><span className="dot"></span>
              <span className="vote-count">{this.state.voteCount} Votes</span>
          </div>
          <div className="question-title">
              <span>{this.props.question}</span>
          </div>
          <div className="question-actions">
              { reply }
              { vote }
              { del }
          </div>
          <div>
            { comments }
          </div>
          <div style={(!this.state.responseBox) ? displayNone : {}}>
            { responseForm }
          </div>
        </li>
      )
    }
    //Generate the question
    return (
      //the inline style is to determine if it should be there or  not
      <div>{ question }</div>
    )
  }
});

export var Respond = React.createClass({
  // var newStyle = {"color":"red", "text-align":"center"}; // example
  /* The initial state of the response box is "". We will also check
  if the user is eligible to Respond */

  /* RESPOND IS UNTESTED */

  getInitialState: function () {
    return({
      response: '',
      isRespondable: this.checkResponable, //check if user is eligible to Respond
      isShown: false
    })
  },
  hideResponseBox: function () {
    this.setState({
      isShown: false
    });
  },
  showResponseBox: function () {
    var curState = this.state.isShown;
    this.setState({
      isShown: !curState
    });
  },
  setResponse: function (e) {
    //setResponse listens to the onChange and sets the value of the content at all times
    this.setState({
      response: e.target.value,
    });
  },
  sendResponse: function () {
    //if eligible to Respond, we will send formData with the response
    if(!isRespondable) {
      this.setState({
        isRespondable: false //user cannot Respond anymore
      });
      //form_data.append('question_id', this.props.qid); //fetch the question id to post to
      //form_data.append('answer', this.state.response); //fetch the current state of response
      //form_data.append('user_id', window.USER_META['id']); //tie it to user id
      //post the comment with an empty binding to DCS.course. Not needed
      //this.postFormData(DCS.common.API.addAnswer, form_data);
      //if(this.props.requiredToDOM) //if you want to add the comment immidietly to the DOM
        //this.postCommentToDOM("", form_data);
    }
  },
  postCommentToDOM: function (course, json) {
    var resp = JSON.parse(json);
    if('error' in resp) { //Error posting comment
    } else {
      var commentprops = {
        subject: this.props.subject, //subject
        number: this.props.number, //course number
        content: this.state.response, //the content of the response
        voteCount: 0, //starts at 0 votes
        IMG: this.props.IMG, //profile img of the user
        contributor: window.USER['name'], //name of the contributor
        userid: window.USER_META['id'], //id of the contributor
        role: window.USER_META['role'], //role of the contributor
        timestamp: this.prettyDateAndTime(), //timestamp of the response
        type: 'comment', //of type comment always
        voted: false, //user has not voted on their own comment
        votable: false, //user cannot vote on their own comment because they own it
        cid: resp['answer_id'], // the comment id
        qid: this.props.qid // its question parent id
      }
      //we are going to find the specific question, we want to mount this comment to
      var questionArr = document.getElementsByClassName("question"); //find all questions on page
      //get the specific question
      questionArr.filter(question => question.getAttribute("data-qid") > String(this.props.qid));
      //when you filter as such, you will only need to refer to the first element
      ReactDOM.render(<Answer {...commentprops} />, questionArr[0]);
    }
  },
  determineSkip: function () { //determine what type of Respond form we have (i.e skip vs no skip)
    if (!this.props.hasSkip)
      return ({display: 'none'}) //if you do not want to have a skip button
  },
  render: function() {
    /* styles */
    let displayNone = {
      display: 'none'
    };
    return (
      <div>
        <div className="question-actions">
            <button className="btn btn-primary btn-reply" type="button" style={(!this.props.replyButton) ? displayNone : {}} onClick = {this.showResponseBox}>REPLY</button>
            <button className="btn btn-link btn-skip" type="button" style={(!this.props.hasSkip) ? displayNone : {}}>SKIP</button>
            <button className="btn btn-icon btn-link btn-save" type="button"><i className="fa fa-star-o"></i></button>
        </div>
        <div className="question-reply" style={(this.state.isShown) ? {} : displayNone}>
            <form onSubmit = {this.sendResponse}>
              <textarea className="form-input" placeholder="Type a response" onChange={this.setResponse}></textarea>
              <div className="reply-actions">
                <button className="btn btn-link btn-cancel-reply" type="button" onClick = {this.hideResponseBox}>CANCEL</button>
                <button className="btn btn-primary btn-submit-reply" type="submit">SUBMIT</button>
              </div>
            </form>
        </div>
      </div>
    )
  }
});

loadSassVariables();
