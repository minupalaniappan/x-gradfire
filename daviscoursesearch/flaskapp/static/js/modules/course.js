import * as common from 'common'
import * as profnote from 'profnote'
import * as update from 'update'
import * as graph from 'graph'
import { Questions, Advice, Courses } from 'api'


function selectTabToDisplay () {
  var tabs = Array.from(document.getElementsByClassName('tabs'));
  var blocks = Array.from(document.getElementsByClassName('carousel'));
  var initialSelectedBlock = Array.from(document.getElementsByClassName('tab margin-side-right-4 tabs left selected'));
  //set the initial view
  document.getElementById(initialSelectedBlock[0].getAttribute('data-name')).style.display = 'block';

  tabs.forEach((elem) => {
    elem.addEventListener("click", (event) => {
      blocks.forEach((block) => {
        block.style.display = 'none';
      });
      tabs.forEach((elem) => {
        elem.className = 'tab margin-side-right-4 tabs left';
      });
      event.target.className = 'tab margin-side-right-4 tabs left selected';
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


export var _init = function() {
  selectTabToDisplay();
  var instructors = update.fetchInstructorsForGradeDistribution(window.COURSE['grades']);
  var instructor = instructors[0];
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

  Courses.instructorNote(window.COURSE['subject'], window.COURSE['number'], function(note) {
    if (window.USER_META['role'] === 'student')
        ReactDOM.render(<profnote.profNote note={note} />, document.getElementById('course-prof-note'));
      else
        ReactDOM.render(<profnote.profNoteToStudent note={note} />, document.getElementById('course-prof-note'));
  })


  if (window.COURSE['grades'].length && window.USER_META) {
    var term = update.fetchTerms(window.COURSE['grades'], instructor)[0];
    term = term['term_month'] +"," + term['term_year'];
    ReactDOM.render(<graph.GradeDistributionBody key={common.createReactRootIndex()} instructor={instructor} term={term} instructors={instructors}/>,
    document.getElementById('distribution'));
  }

};
