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

export var QAcommon = React.createClass({
  /* QA common is the class that is the body for
  both questions and answers. */
  getInitialState: function() {
    return ({
      voteCount: this.props.initialVoteCount, //current votes for the question
      votable: this.determinevotable(), //determine if current user can vote on it
      voted: this.props.voted //has this current user voted
    });
  },
  isOwner: function() {
    //determine if this user wrote the question
    return (this.props.userid == window.USER_META['id'])
  },
  determinevotable: function() {
     //if they are the owner, if user has already voted on it, if the question/comment can be voted on
    if (this.isOwner() || !this.props.voted || this.props.votable)
      return false
    //if all cases are false, then they are eligible to vote
    return true
  },
  determineBadge: function(role) {
    //determine if this user should have a verified badge
    if (role !== 'student')
      return true //this means they are either a counselor or instructor
    return false //student
  },
  onVote: function(type) {
    //increment vote count if they are eligible to vote or have not voted
    if(this.state.votable || !this.state.voted) {
      this.setState({
        voteCount: this.state.voteCount + 1, //increment vote
        voted: true, //they have now voted
        votable: false //after voting, state changes to now false
      });
      //write a new FormData with the id and type of element they voted on
      var form_data = new FormData();
      form_data.append('item_id', this.props.qid); //the id of the object
      form_data.append('type', this.props.type); //question or comment
      postFormData(API.upvote, form_data); //sent
    }
  },
  render: function() {
    /*render the common elements of questions and answers
    subject, course number, content, voteCount, profile img src
    the contributor name, the timestamp
    Example
      <p>ECS | 30</p>
      <p>"content"</p>
      <p>8 votes</p>
      <profile img>
      <p>Verified</p>
      <p>Christopher Nitta</p>
      <p>Mar. 3 2016, 5PM</p>
    */
    let displayNone = { //use this to determine if there should be a verified badge
      display: 'none'
    };

    return (
      <div>
        <p>{this.props.subject} | {this.props.number}</p>
        <p>{this.props.content}</p>
        <p>{this.state.voteCount} votes</p>
        <p style = {this.determineBadge(this.props.role) ? displayNone : {}} >Verified</p>
        <img src = {this.props.IMG } />
        <p>{this.props.contributor}</p>
        <p>{this.props.timestamp}</p>
      </div>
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
      responseCount: this.props.initialCommentCount, //will change when user responds
      isDeleted: false //currently not deleted
    });
  },
  /* Delete the question */
  onDeleteQuestion: function() {
    //delete question
    var form_data = new FormData();
    form_data.append('question_id', this.props.qid); //preparing to delete
    postFormData(API.delQuestion, form_data); //deleted
    this.setState({ //the state changes, so this is where we can update the dom using the state
      isDeleted: true //isDelete turns to true realtime
    });
  },
  /* When a comment is added, increment the total # of responses */
  onRespond: function() {
    //increment comment count
    this.setState({
      responseCount: this.state.responseCount + 1 //realtime, responseCount ups by 1
    });
  },
  render: function() {
    /* styles */
    let displayNone = { //Use this to control if you want to show comment section and response form
      display: 'none'
    };

    //properties common among questions and answers
    var question, del; //we will use these to set their display for when the question is deleted or not
    var commonprops = {
      subject: this.props.subject, //course subject
      number: this.props.number, //course number
      content: this.props.content, //question content
      voteCount: this.props.initialVoteCount, //current question vote count
      IMG: this.props.IMG, //profile img of the question asker
      contributor: this.props.contributor, //profile name of the question asker
      userid: this.props.userid, //id of the question asker
      role: this.props.role, //role of the asker
      timestamp: this.props.timestamp, //time stamp of when the question was posted
      type: this.props.type, //will be "question", check the driver code in profile.js
      voted: this.props.voted, //has the current user voted this question
      votable: this.props.votable, //can this question be voted on
      qid: this.props.qid //the question id
    }
    //properties common among all responses

    if(this.props.userid == window.USER_META['id']) //if they are the owner, it can have the delete button
      del = (
        <a onClick = {this.onDeleteQuestion}>Delete</a> //triggers onDeleteQuestion when clicked
      );
    if(!this.state.isDeleted) {
      var commonContent = <QAcommon {...commonprops} />; //will be the question header
      var comments; //lets see if we want to show comments or if it has comments
      var responseForm = <Respond {...commonprops} /> //response form

      //if there are more than 0 comments and we want to show comments
      if (this.props.initialCommentCount && withComments) {
        var commentsdata = this.props.answers; //answers array
        comments = commentsdata.map(function(obj, num){ //iterate through this array
          var commentprops = {
            subject: this.props.subject, //subject of question
            number: this.props.number, //class num of question
            content: obj['answer'], //answer to the comment
            voteCount: obj['votes'], //votes on the comment
            IMG: "", //profile img of the contributor to the comment
            contributor: obj['answerer'], //the name of the contributor
            userid: obj['user_id'], //commenter id
            role: obj['role'], //commenter role
            timestamp: obj['timestamp'], //timestamp of the comment
            type: "comment", //of type comment
            voted: obj['user_voted'], //has the user voted on this comment
            votable: true, //will always be able to vote on comment
            cid: obj['id'], //comment id
            qid: this.props.qid //parent question id
          }
          return (<Comment {...commentprops} />);
        });
      }
      question = (
        <div>
          { commonContent }
          { del }
          <div style={(!this.props.withComments) ? displayNone : {}}>
            { comments }
          </div>
          <div style={(this.props.userAnswered) ? displayNone : {}}>
            { responseForm }
          </div>
        </div>
      )
    }
    //Generate the question
    return (
      //the inline style is to determine if it should be there or  not
      <div>
        { question }
      </div>
    )
  }
});

export var Comment = React.createClass({
  /* The initial state of a comment does not include
  a response count. Only the isDeleted flag is set */

  /* COMMENT IS UNTESTED */

  getInitialState: function() {
    return({
      isDeleted: false, //comment won't be deleted on load
    })
  },
  /* Delete the comment */
  onDeleteComment: function() {
    var form_data = new FormData();
    form_data.append('answer_id', answer_id); //prep delete
    DCS.common.postFormData(API.delAnswer, form_data); //delete
    this.setState({
      isDeleted: true //real time set the state
    });
  },
  render: function() {
    /* Properties common among all questions and answers */
    var comment, del; //we will use these to set their display for when the comment is deleted or not
    var commonprops = {
      subject: this.props.subject,
      number: this.props.number,
      content: this.props.content,
      voteCount: this.props.initialVoteCount,
      IMG: this.props.IMG,
      contributor: this.props.contributor,
      userid: this.props.userid,
      role: this.props.role,
      timestamp: this.props.timestamp,
      type: this.props.type,
      voted: this.props.voted,
      votable: this.props.votable,
    }
    /* Properties common among all answers */
    var cprops = {
      cid: this.props.cid, // the comment id
      qid: this.props.qid // its question parent id
    }

    if(this.props.userid == window.USER_META['id'])
      del = (
        <a onClick = {this.onDeleteComment}>Delete</a> //if this user is the writer of the comment, add delete
      );
    if(!this.state.isDeleted)
      comment = (
        <div {...this.cprops}>
          <QAcommon {...this.commonprops}>
          </QAcommon>
          { del }
        </div>
      )

    /* Generate the comment */
    return(
      //inline style to determine if it should be seen or not
      <div>
        { comment }
      </div>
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
      isRespondable: this.checkResponable //check if user is eligible to Respond
    })
  },
  checkResponsable: function () {
    //Have they answered it or did they contribute the question
    return (!(this.props.isOwner()));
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
      form_data.append('question_id', this.props.qid); //fetch the question id to post to
      form_data.append('answer', this.state.response); //fetch the current state of response
      form_data.append('user_id', window.USER_META['id']); //tie it to user id
      //post the comment with an empty binding to DCS.course. Not needed
      this.postFormData(DCS.common.API.addAnswer, form_data);
      if(this.props.requiredToDOM) //if you want to add the comment immidietly to the DOM
        this.postCommentToDOM("", form_data);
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
      ReactDOM.render(<Comment {...commentprops} />, questionArr[0]);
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
        <button name = "reply">Reply</button>
        <button name = "skip" style={(!this.props.hasSkip) ? displayNone : {}}>Skip</button>
        <form onSubmit = {this.sendResponse}>
          <input type = "text" placeholder = "type a response" onChange={this.setResponse} />
          <input type = "submit" value = "Submit"/>
        </form>
      </div>
    )
  }
});

loadSassVariables();
