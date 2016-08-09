import * as common from 'common'
import * as update from 'update'
import * as graph from 'graph'
import * as constants from 'constants'
import * as index from 'index'
import * as profile  from 'profile'
import * as results from 'results'
import * as course from 'course'
import * as schedule from 'schedule'
import * as instructor from 'instructor'
import * as login from 'login'
import * as signup from 'modules/signup'
import * as transcript_upload from 'transcript_upload'
import * as user_settings from 'user_settings'
import * as userqa from 'userqa'
import * as read from 'read'
import * as write from 'write'
import * as answer from 'answer'
import * as question from 'question'

var initByPage = {
  'index': index._init,
  'profile': profile._init,
  'results': results._init,
  'course': course._init,
  'schedule': schedule._init,
  'instructor': instructor._init,
  'login': login._init,
  'signup': signup._init,
  'transcript_upload': transcript_upload._init,
  'user_settings': user_settings._init,
  'read': read._init,
  'write': write._init,
  'answer': answer._init,
  'question': question._init
};

var start = function() {
    var active_page = document.body.dataset.page;
    initByPage[active_page]();
  }
if(typeof $ != 'undefined') {
  $(document).ready(start);
}
else {
  window.onload = start;
}

document.getElementsByClassName('mobile-link')[0].addEventListener("click", function(event){
    event.preventDefault()
    document.body.classList.toggle('nav-open');
});