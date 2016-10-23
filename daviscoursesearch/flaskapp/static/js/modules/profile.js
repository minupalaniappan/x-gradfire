import * as common from 'common'
import * as update from 'update'
import { GenericBlock } from 'block'
import { Questions, Courses, Advice, User } from 'api'
import * as cards from 'cards'


function selectTabToDisplay () {
	var tabs = Array.from(document.getElementsByClassName('tabs'));
	var blocks = Array.from(document.getElementsByClassName('carousel'));

	//set the initial view
	blocks[0].style.display = 'block';

	tabs.forEach((elem) => {
		elem.addEventListener("click", (event) => {
			blocks.forEach((block) => {
				block.style.display = 'none';
			});
			tabs.forEach((elem) => {
				elem.className = 'tab column-2 tabs left';
			});
			event.target.className = 'tab column-2 tabs left selected';
			document.getElementById(event.target.dataset.name).style.display = 'block';
		});
	});
}

export function _init() {
	selectTabToDisplay();
	const studentThoughts = <common.PaginatedAdvice
		column_size = {12} adviceApiFunc={Advice.givenByUser}/>
	const answersForMe = <common.PaginatedQuestions
		column_size = {12}
		questionApiFunc={Questions.relevantAnswers}
		/>
	const contentContainer = (<div className="column-8">{answersForMe}{studentThoughts}</div>);
	const notification_stream = (<common.PaginatedNotifications column_size = {4} notificationApiFunc={User.notifications}/>);
	ReactDOM.render(contentContainer, document.getElementById('content_stream'));
	ReactDOM.render(notification_stream, document.getElementById('notification_stream'));

	ReactDOM.render(<common.CourseStream
		courseApiFunc = {Courses.savedCourses.bind(null, 'term')}
		caption = {'Classes you follow'}
		header = {'Favorites'}
		column_size = {12}
		id = {'following'}
		type = {'following'}
	/>, document.getElementById('saved_courses'));
	ReactDOM.render(<common.CourseStream
		courseApiFunc = {Courses.completedCourses.bind(null, 'all', 'term')}
		caption = {'Classes you have finished'}
		header = {'History'}
		column_size = {12}
		id = {'completed'}
		type = {'completed'}
		/>, document.getElementById('previous_courses'));
	ReactDOM.render(<common.CourseStream
		caption = {'Find new classes that are core to your degree'}
		header = {'Major discovery'}
		column_size = {12}
		id = {'major'}
		type = {'major'}
		courseApiFunc = {User.discoveriesForType.bind(null, 'major')}
	/>, document.getElementById('major'));
	ReactDOM.render(<common.CourseStream
		column_size = {12}
		caption = {'The most popular classes students in your major take'}
		header = {'Random'}
		id = {'popular'}
		type = {'random'}
		courseApiFunc = {User.discoveriesForType.bind(null, 'random')}
	/>, document.getElementById('popular'));

}