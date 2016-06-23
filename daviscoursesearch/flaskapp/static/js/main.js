import { common } from 'common'
import { constants } from 'constants'
import { index } from 'index'
import { profile } from 'profile'
import { results } from 'results'
import { course } from 'course'
import { schedule } from 'schedule'
import { instructor } from 'instructor'
import { login } from 'login'
import { signup } from 'modules/signup'
import { transcript_upload } from 'transcript_upload'
import { user_settings } from 'user_settings'


var DCS = {
  //adding major page
  constants: constants,
  course: course,
  common: common,
  results: results,
  user_settings: user_settings,
  instructor: instructor,
  signup: signup,
  schedule: schedule,
  profile: profile,
  transcript_upload: transcript_upload,
  index: index,
  login: login,
  start: function() {
    var active_page = document.body.dataset.page;
    DCS.course.onLoadDropdown();
    if(active_page && active_page in this) {
      this.common.headerDropdown();
      var page = this[active_page];
      if(page)
        page._init();
    }
    DCS.common.loadSassVariables();
  }
};

if(typeof $ != 'undefined') {
  $(document).ready(DCS.start.bind(DCS));
}
else {
  window.onload = DCS.start.bind(DCS);
}
