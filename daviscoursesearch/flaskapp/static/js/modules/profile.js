import * as common from 'common'
import * as update from 'update'
import { GenericBlock } from 'block'
import { Questions, Courses, Advice, User } from 'api'


function selectTabToDisplay () {
	var tabs = Array.from(document.getElementsByClassName('tabs-children'));
	var blocks = Array.from(document.getElementsByClassName('course-block'));

	//set the initial view
	blocks[0].style.display = 'block';

	tabs.forEach((elem) => {
		elem.addEventListener("click", (event) => {
			blocks.forEach((block) => {
				block.style.display = 'none';
			});
			tabs.forEach((elem) => {
				elem.className = 'tabs-children';
			});
			event.target.className = 'tabs-children selected';
			document.getElementById(event.target.dataset.name).style.display = 'block';
		});
	});
}

export function _init() {
	selectTabToDisplay();

	const studentThoughts = <common.PaginatedAdvice
		adviceApiFunc={Advice.givenByUser}/>
	const answersForMe = <common.PaginatedQuestions
		questionApiFunc={Questions.relevantAnswers}
		hideSave={false} showBadges={true}/>
	const contentContainer = (<div>{answersForMe}{studentThoughts}</div>);
	const notification_stream = (<common.PaginatedNotifications notificationApiFunc={User.notifications}/>);
	ReactDOM.render(contentContainer, document.getElementById('content_stream'));
	ReactDOM.render(notification_stream, document.getElementById('notification_stream'));
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {4}
		header = {'Completed'}
		id = {'completed'}
		object_count = {window.completed_courses.length}
		caption = {'Classes you have already taken'}
		data = {window.completed_courses}
		type = {'courses'}
		/>, document.getElementById('previous_courses'));
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {4}
		header = {'Following'}
		id = {'following'}
		object_count = {window.ADDED_COURSES.length}
		caption = {'Classes you are interested in'}
		data = {window.ADDED_COURSES}
		type = {'courses'}
		fetchComponentsWithCallback = {this.fetchQuestionsWithCallback}

		/>, document.getElementById('saved_courses'));
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {1}
		header = {'Popular 50'}
		id = {'popular'}
		object_count = {50}
		caption = {'The 50 best classes to take, ranked for you.'}
		type = {'courses'}
	/>, document.getElementById('top-50'));
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {4}
		header = {'Diving deep'}
		id = {'deep'}
		object_count = {15}
		caption = {'Fascinating classes that focus on the mind, exotic culture and rich history.'}
		type = {'courses'}
	/>, document.getElementById('dive_deep'));

}