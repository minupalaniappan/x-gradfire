import * as common from 'common'
import * as profnote from 'profnote'
import * as update from 'update'
import * as graph from 'graph'
import { Questions, Advice, Courses } from 'api'
import * as header from 'header'

export var _init = function() {
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
    document.getElementById('course-add-delete-container'));
  header.courseCommunityTabs();
  if(window.USER_META) {
    switch (window.USER_META['role']) {
      case 'student':
        break;
      case 'instructor':
        // Prof note
        break;
      default:
        break;
    }
  }
};
