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

export var qacommon = React.createClass({
  getInitialState: function() {
    return ({
      voteCount: this.props.initialVoteCount,
      hasBadge: this.determineBadge(this.props.role),
      votable: this.determineVotable(),
      voted: this.props.voted
    });
  },
  isOwner: function() {
    //determine if this user wrote the question
    return (this.props.userid == window.USER_META['id'])
  },
  determineVotable: function() {
     //if they are the owner, the question is not votable or they have already voted on it
    if (this.isOwner() || this.props.votable || !this.props.voted)
      return false
    //if all cases are false, then they are eligible to vote
    return true
  },
  determineBadge: function(role) {
    //determine if this user should have a verified badge
    if (role !== 'student')
      return true
    return false
  },
  onVote: function(type) {
    //increment vote count if they are eligible to vote
    if(this.state.votable) {
      this.setState({
        voteCount: this.state.voteCount + 1, //increment vote
        voted: true, //they have now voted
        votable: false //they are ineligible to vote
      });
      //write a new FormData with the id and type of element they voted on
      var form_data = new FormData();
      form_data.append('item_id', this.props.qid);
      form_data.append('type', this.props.type);
      postFormData(API.upvote, form_data);
    }
  },
  render() {
    /*render the common elements of questions and answers
    subject, course number, content, voteCount, profile img src
    the contributor name, the timestamp
    */
    return (
      <div>
        <p>{this.props.subject} | {this.props.number}</p>
        <p>{this.props.content}</p>
        <p>{this.state.voteCount}</p>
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
      responseCount: this.props.initialCommentCount,
      isDeleted: false
    });
  },
  /* Delete the question */
  onDeleteQuestion: function() {
    //delete question
    var form_data = new FormData();
    form_data.append('question_id', this.props.qid);
    postFormData(API.delQuestion, form_data);
    this.setState({
      isDeleted: true
    });
  },
  setDeleteDisplay: function () { //destroy the comment
    return ({display: 'none'});
  },
  /* When a comment is added, increment the total # of responses */
  onRespond: function() {
    //increment comment count
    this.setState({
      responseCount: this.state.responseCount + 1
    });
  },
  render() {
    //properties common among questions and answers
    var question, del; //we will use these to set their display for when the question is deleted or not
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
      votable: this.props.votable
    }
    //properties common among questions
    var qprops = {
      qid: this.props.qid, //question id
      initialCommentCount: this.props.initialCommentCount //current comment list
    }
    if(this.props.userid == window.USER_META['id'])
      del = (
        <a onClick = {this.onDeleteQuestion}>Delete</a>
      );
    if(!this.state.isDeleted)
      question = (
        <div {...this.qprops}>
          <qacommon {...this.commonprops}>
          </qacommon>
          { del }
        </div>
      )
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
  getInitialState: function() {
    return({
      isDeleted: false,
    })
  },
  /* Delete the comment */
  onDeleteComment: function() {
    var form_data = new FormData();
    form_data.append('answer_id', answer_id);
    DCS.common.postFormData(API.delAnswer, form_data);
    this.setState({
      isDeleted: true
    });
  },
  render() {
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
        <a onClick = {this.onDeleteComment}>Delete</a>
      );
    if(!this.state.isDeleted)
      comment = (
        <div {...this.cprops}>
          <qacommon {...this.commonprops}>
          </qacommon>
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
export var respond = React.createClass({
  // var newStyle = {"color":"red", "text-align":"center"}; // example
  /* The initial state of the response box is "". We will also check
  if the user is eligible to respond */
  getInitialState: function () {
    return({
      response: '',
      isRespondable: this.checkResponable() //check if user is eligible to respond
    })
  },
  checkResponsable: function () {
    //Have they answered it or did they contribute the question
    return (!(this.props.userAnswered || this.props.isOwner()));
  },
  setResponse: function (e) {
    //setResponse listens to the onChange and sets the value of the content at all times
    this.setState({
      response: e.target.value,
    });
  },
  sendResponse: function () {
    //if eligible to respond, we will send formData with the response
    if(!isRespondable) {
      this.setState({
        isRespondable: false //user cannot respond anymore
      });
      form_data.append('user_id', this.props.qid); //fetch the question id to post to
      form_data.append('answer', this.state.response); //fetch the current state of response
      form_data.append('user_id', this.props.userid); //tie it to user id
      //post the comment with an empty binding to DCS.course. Not needed
      DCS.common.postFormData(DCS.common.API.addAnswer, form_data, this.postCommentToDOM("", form_data));
    }
  },
  postCommentToDOM: function (course, formdata) {
    var resp = JSON.parse(json);
    if('error' in resp) { //Error posting comment
    } else {
      var commentprops = {
        subject: this.props.subject,
        number: this.props.number,
        content: this.state.response,
        voteCount: 0,
        IMG: this.props.IMG,
        contributor: window.USER['name'],
        userid: window.USER_META['id'],
        role: window.USER_META['role'],
        timestamp: this.prettyDateAndTime(),
        type: 'comment',
        voted: false,
        votable: false,
        cid: resp['answer_id'], // the comment id
        qid: this.props.qid // its question parent id
      }
      //we are going to find the specific question, we want to mount this comment to
      var questionArr = document.getElementsByClassName("question");
      //get the specific question
      questionArr.filter(question => question.getAttribute("data-qid") > String(this.props.qid));
      //when you filter as such, you will only need to refer to the first element
      ReactDOM.render(<Comment {...commentprops} />, questionArr[0]);
    }
  },
  determineSkip: function () { //determine what type of respond form we have (i.e skip vs no skip)
    if (!this.props.hasSkip)
      return ({display: 'none'}) //if you do not want to have a skip button
  },
  render() {
    <div>
      <button name = "reply"></button>
      <button name = "skip" style={this.determineSkip}></button>
      <form onSubmit = {this.sendResponse}>
        <input type = "text" placeholder = "type a response" onChange={this.setResponse} />
        <input type = "submit"/>
      </form>
    </div>
  }
});

loadSassVariables();
