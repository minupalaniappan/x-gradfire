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

	var completed_courses = window.completed_courses.map((result, index) => {
		return (
			<cards.Template key={common.createReactRootIndex()}
							data = {result}
                            columns = {1}
                            column_size = {12}
                            className = "column-12"
                            {...result}/>
		)
	});

	var saved_courses = window.ADDED_COURSES.map((result, index) => {
		return (
			<cards.Template key={common.createReactRootIndex()}
							data = {result}
                            columns = {1}
                            column_size = {12}
                            className = "column-12"
                            {...result}/>
		)
	});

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
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {1}
		header = {'Completed'}
		id = {'completed'}
		object_count = {completed_courses.length}
		caption = {'Classes you have already taken'}
		data = {completed_courses}
		type = {'courses'}
		/>, document.getElementById('previous_courses'));
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {1}
		header = {'Following'}
		id = {'following'}
		caption = {'Classes you are interested in'}
		data = {saved_courses}
		type = {'courses'}
		fetchComponentsWithCallback = {this.fetchQuestionsWithCallback}
		/>, document.getElementById('saved_courses'));
	ReactDOM.render(<common.CourseStream
		caption = {'The rare gems that no one knows about'}
		header = {'Fresh finds'}
		column_size = {12}
		id = {'breadth'}
		type = {'ge'}
	/>, document.getElementById('breadth'));
	ReactDOM.render(<common.CourseStream
		caption = {'Find new classes that are core to your degree'}
		header = {'Major discovery'}
		column_size = {12}
		id = {'major'}
		type = {'major'}
	/>, document.getElementById('major'));
	ReactDOM.render(<common.CourseStream
		column_size = {12}
		caption = {'The most popular classes students in your major take'}
		header = {'Degree Top 50'}
		id = {'popular'}
		type = {'random'}
	/>, document.getElementById('popular'));

}