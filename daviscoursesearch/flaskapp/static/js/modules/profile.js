import * as common from 'common'
import * as update from 'update'
import * as userqa from 'userqa'
import * as mycourses from 'mycourses'
import { Questions } from 'api'

function selectTabToDisplay () {
	var tabs = document.getElementsByClassName('tabs-children');
	tabs.forEach((elem) => {
		elem.addEventListener("click", (event) => {
			console.log(event);
		});
	});
}

export function _init() {
	selectTabToDisplay();
	ReactDOM.render(<mycourses.SavedList />, document.getElementById('saved_courses'));
	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('previous_courses'));
}