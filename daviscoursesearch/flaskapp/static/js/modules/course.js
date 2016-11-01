import * as common from 'common'
import * as profnote from 'profnote'
import * as update from 'update'
import * as graph from 'graph'
import { Questions, Advice, Courses } from 'api'

function initBlock () {
  var blocks = Array.from(document.getElementsByClassName('carousel'));
  if (window.USER_META && window.USER_META['role'] === 'student')
    blocks[0].style.display = 'block';
}

function hideBlocks () {
  var blocks = Array.from(document.getElementsByClassName('carousel'));
  blocks.forEach((block) => {
    block.style.display = 'none';
  });
}

function selectTabToDisplay () {
  var tabs = Array.from(document.getElementsByClassName('tabs'));

  tabs.forEach((elem) => {
    elem.addEventListener("click", (event) => {
      hideBlocks();
      tabs.forEach((elem) => {
        elem.className = 'tab  margin-side-4 tabs left padding-1';
      });
      event.target.className = 'tab  margin-side-4 tabs left selected padding-1';
      document.getElementById(event.target.dataset.name).style.display = 'block';
    });
  });
}

var sectionModalParameters = {};
   var errors = {
      limit_1: 'You already answered this question.',
      unverified: 'You need to <a target="_blank" href="/profile">verify your account</a> before posting.',
      dupe: 'You already asked this question.'
    };

function studentMain () {
  ReactDOM.render(<common.QAStream type = {'question'}
                                 key={common.createReactRootIndex()}
                                 subject = {window.COURSE['subject']}
                                 column_size = {12}
                                 number = {window.COURSE['number']}
                                 title = {window.COURSE['title']}/>,
  document.getElementById("course-questions"));
  ReactDOM.render(<common.QAStream type = {'advice'} key={common.createReactRootIndex()}
                                 subject = {window.COURSE['subject']}
                                 column_size = {12}
                                 number = {window.COURSE['number']}
                                 title = {window.COURSE['title']}/>,
  document.getElementById("course-advice"));
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
  document.getElementById('course-add-delete-container'));
  /*Courses.instructorNote(window.COURSE['subject'], window.COURSE['number'], function(note) {
      ReactDOM.render(<profnote.profNoteToStudent subject={window.COURSE['subject']} number = {window.COURSE['number']} />, document.getElementById('course-prof-note'));
  });

  Courses.instructorNote(window.COURSE['subject'], window.COURSE['number'], function(note) {
      ReactDOM.render(<profnote.profNoteToStudent subject={window.COURSE['subject']} number = {window.COURSE['number']} />, document.getElementById('course-prof-note'));
  });*/ 

}

function teacherMain () {
  ReactDOM.render(<common.QAStream type = {'question'}
                                 key={common.createReactRootIndex()}
                                 subject = {window.COURSE['subject']}
                                 column_size = {12}
                                 number = {window.COURSE['number']}
                                 title = {window.COURSE['title']}/>,
  document.getElementById("course-questions"));
  ReactDOM.render(<common.QAStream type = {'advice'} key={common.createReactRootIndex()}
                                 subject = {window.COURSE['subject']}
                                 column_size = {12}
                                 number = {window.COURSE['number']}
                                 title = {window.COURSE['title']}/>,
  document.getElementById("course-advice"));
  ReactDOM.render(<common.SaveCourse initialMode={update.hasCourse(window.COURSE['subject'], window.COURSE['number'], window.ADDED_COURSES)} />,
  document.getElementById('course-add-delete-container'));

  /*Courses.instructorNote(window.COURSE['subject'], window.COURSE['number'], function(note) {
        ReactDOM.render(<profnote.profNote note={note} />, document.getElementById('course-prof-note'));
  });*/

}

export var _init = function() {
  hideBlocks();
  selectTabToDisplay();
  initBlock();
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
  if(window.USER_META) {
    switch (window.USER_META['role']) {
      case 'student':
        studentMain();
        break;
      case 'instructor':
        teacherMain();
        break;
      default:
        break;
    }
  }

  if (!window.USER_META) {
    ReactDOM.render(<graph.GraphWarning url={'/'} message={'Make an account to view grades'}/>, document.getElementById('distribution'));
  } else if (!window.COURSE['grades'].length) {
    ReactDOM.render(<graph.GraphWarning url={'/about'} message={'This class does not have data'}/>, document.getElementById('distribution'));
  } else {
    var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
    term = term['term_month'] +"," + term['term_year'];
    ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>, document.getElementById('distribution'));
  }


};
