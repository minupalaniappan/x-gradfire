import * as common from 'common'
import * as profnote from 'profnote'
import * as update from 'update'
import * as graph from 'graph'
import { Questions, Advice, Courses } from 'api'
import * as header from 'header'

export var _init = function() {
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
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

  if (!window.USER_META) {
    ReactDOM.render(<graph.GraphWarning url={'/'}
      message={'Make an account to view grade statistics history'}
      imageUrl={'/static/imgs/grades.png'} />, document.getElementById('distribution'));
  } else if (!window.COURSE['grades'].length) {
    ReactDOM.render(<graph.GraphWarning url={'/about'} message={'This class does not have data'}/>, document.getElementById('distribution'));
  } else {
    var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
    term = term['term_month'] +"," + term['term_year'];
    ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>, document.getElementById('distribution'));
  }



};
