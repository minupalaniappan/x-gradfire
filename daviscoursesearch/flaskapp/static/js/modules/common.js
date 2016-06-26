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
  getInitialState: function () {
    return {
      voteCount: this.props.initialVoteCount,
      hasBadge: this.determineBadge(this.props.role),
      votable: this.determineVotable(),
      isOwner: this.determineOwner(this.props.userid)
    };
  },
  isOwner: function () {
    //determine if this user wrote the question
    return (this.props.userid == window.USER_META['id'])
  },
  determineVotable: function () {
    //determine if user can vote on the question
    if (!this.props.votable)
      return this.isOwner()
    return true
  },
  determineBadge: function (role) {
    //determine if this user should have a verified badge
    if (role !== 'student')
      return true
    return false
  },
  onVote: function (type) {
    //increment vote count
    this.setState({
      voteCount: this.state.voteCount + 1
    });
    var form_data = new FormData();
    form_data.append('item_id', this.props.qid);
    form_data.append('type', this.props.type);
    postFormData(API.upvote, form_data);
  },
  render() {
    return (
      <p>{this.props.subject} | {this.props.number}</p>
      <p>{this.props.content}</p>
      <p>{this.state.voteCount}</p>
      <img src = {this.props.askerimg } />
      <p>{this.props.asker}</p>
      <p>{this.props.timestamp}</p>
    )
  }
});

export var question = React.createClass({
  getInitialState: function() {
    return {
      responseCount: this.props.initialCommentCount,
      isDeleted: false
    };
  },
  onDeleteQuestion: function() {
    //delete question
    var form_data = new FormData();
    form_data.append('question_id', this.props.qid);
    postFormData(API.delQuestion, form_data);
    this.setState({
      isDeleted: true
    });
  },
  onRespond: function() {
    //increment comment count
    this.setState({
      responseCount: this.state.responseCount + 1
    });
  },
  render() {
    <div qid = {this.props.qid}>
      <qacommon qid = {this.props.qid} type = {this.props.type}>
      </qacommon>
    </div>
  }
});

loadSassVariables();
