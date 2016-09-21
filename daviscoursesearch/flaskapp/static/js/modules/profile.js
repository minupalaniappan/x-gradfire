import * as common from 'common'
import * as update from 'update'
import * as userqa from 'userqa'
import * as mycourses from 'mycourses'

export function _init() {
	ReactDOM.render(<mycourses.SavedList />, document.getElementById('saved_courses'));
	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('previous_courses'));
}