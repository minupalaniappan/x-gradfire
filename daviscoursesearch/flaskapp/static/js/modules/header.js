/* For the header */
import * as common from 'common'
import { GenericBlock } from 'block'
import { Questions, Courses, Advice, User } from 'api'


export var renderAutoComplete = function () {
  if (document.getElementById('autocompleteSearch'))
  ReactDOM.render(<common.AutocompleteSearch key={common.createReactRootIndex()} />, document.getElementById('autocompleteSearch'));
}

export var disambiguateRole = function() {

};


export var studentDriver = function () {
  var profileTabs = {
      dataMajor: 'Your Major',
      dataPopular: 'Popular',
      dataGe: 'Top GEs',
      dataActivity: 'Your Q&A',
      dataCompleted: 'Completed', 
      dataFollowing: 'Bookmarked'
  }

  console.log(Courses.completedCourses);

  var profileComponents = {
    dataMajor: (<common.CourseStream
                  column_size = {12}
                  id = {'major'}
                  type = {'major'}
                  courseApiFunc = {User.discoveriesForType.bind(null, 'major')}/>),
    dataPopular: (<common.CourseStream
              column_size = {12}
              id = {'popular'}
              type = {'random'}
              courseApiFunc = {User.discoveriesForType.bind(null, 'random')}
              />),
    dataGe: (<common.CourseStream
              column_size = {12}
              id = {'breadth'}
              type = {'ge'}
              courseApiFunc = {User.discoveriesForType.bind(null, 'ge')}
            />),
    dataActivity: (<common.PaginatedQuestions
                    column_size = {12}
                    questionApiFunc={Questions.relevantAnswers}
                    />),
    dataCompleted: (<common.CourseStream
                    column_size = {12}
                    id = {'completed'}
                    type = {'completed'}
                    courseApiFunc={Courses.completedCourses}
                    />),
    dataFollowing: (<common.CourseStream
                    column_size = {12}
                    id = {'saved'}
                    type = {'saved'}
                    courseApiFunc={Courses.savedCourses}
                    />),

  }

  ReactDOM.render(<common.TabbedAPI
    tabs = {profileTabs}
    components = {profileComponents}
    isMobile = {false} />,
  document.getElementById("profile_tools_desktop"));

  ReactDOM.render(<common.TabbedAPI
    tabs = {profileTabs}
    components = {profileComponents}
    isMobile = {true} />,
  document.getElementById("profile_tools_mobile"));

}


/* For the course header */

export var courseCommunityTabs = function () {
  /*
  var courseTabs = {
    dataReviews: 'Reviews',
  }

  var courseComponents = {
    dataReviews: (),
  }*/

  ReactDOM.render(<common.QAStream
                    type = {'advice'}
                    key={common.createReactRootIndex()}
                    subject = {window.COURSE['subject']}
                    column_size = {12}
                    number = {window.COURSE['number']}
                    title = {window.COURSE['title']}/>, document.getElementById('dataReviews'))

  /*ReactDOM.render(<common.TabbedAPI
  tabs = {courseTabs}
  components = {courseComponents}
  isMobile = {false} />,
  document.getElementById("course_toolset"));*/

}

export var headerDriver = function () {
  renderAutoComplete()
}