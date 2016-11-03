import * as common from 'common'
import * as update from 'update'
import { GenericBlock } from 'block'
import { Questions, Courses, Advice, User } from 'api'
import * as cards from 'cards'
x
function initBlock () {
	var blocks = Array.from(document.getElementsByClassName('carousel'));
	blocks[0].style.display = 'block';
}

function hideBlocks () {
	var blocks = Array.from(document.getElementsByClassName('carousel'));
	blocks.forEach((block) => {
		block.style.display = 'none';
	});
}

function clearHighlight (event) {
	var tabs = Array.from(document.getElementsByClassName('tabs'));
	tabs.forEach((elem) => {
		elem.className = 'tab column-2 tabs left padding-1';
	});
	if (event)
		event.target.className = 'tab column-2 tabs left selected padding-1';
}

function selectTabToDisplay () {
	var tabs = Array.from(document.getElementsByClassName('tabs'));

	tabs.forEach((elem) => {
		elem.addEventListener("click", (event) => {
			hideBlocks();
			clearHighlight(event);
			var e = document.getElementById("profileTabChange");
			document.getElementById("profileTabChange").value = event.target.dataset.name;
			document.getElementById(event.target.dataset.name).style.display = 'block';
		});
	});
}

function selectTabToDisplayMobile () {
	var e = document.getElementById("profileTabChange");
	e.addEventListener("change", (event) => {
		hideBlocks();
		clearHighlight();
		var tabSelected = e.options[e.selectedIndex].value;
		var highlightedTab = $('p[data-name='+ e.options[e.selectedIndex].value +']').get();
		highlightedTab[0].className = 'tab column-2 tabs left selected padding-1';
		document.getElementById(tabSelected).style.display = 'block';
	});
}

function studentMain () {
	ReactDOM.render(<common.CourseStream
		caption = {'Find new classes that are core to your degree'}
		header = {'Major discovery'}
		column_size = {12}
		id = {'major'}
		type = {'major'}
		courseApiFunc = {User.discoveriesForType.bind(null, 'major')}
	/>, document.getElementById('major'));
	const studentThoughts = <common.PaginatedAdvice
		column_size = {12} adviceApiFunc={Advice.givenByUser}/>
	const answersForMe = <common.PaginatedQuestions
		column_size = {12}
		questionApiFunc={Questions.relevantAnswers}
		/>

	const transcript_warning = (<common.Warning
									message = {'Your transcript is out of date, please update it!'}
									link = {'/settings'}
								/>);

	const contentContainer = (<div className="column-10">{answersForMe}</div>);
	//const notification_stream = (<common.PaginatedNotifications column_size = {4} notificationApiFunc={User.notifications} className={"mobileTrue"}/>);
	ReactDOM.render(contentContainer, document.getElementById('content_stream'));
	//ReactDOM.render(notification_stream, document.getElementById('notification_stream'));

	if (window.USER_META['transcript_needs_update'])
		ReactDOM.render(transcript_warning, document.getElementById('transcript_warning'));

	ReactDOM.render(<common.CourseStream
		courseApiFunc = {Courses.savedCourses}
		caption = {'Classes you follow'}
		header = {'Favorites'}
		column_size = {12}
		id = {'following'}
		type = {'following'}
	/>, document.getElementById('saved_courses'));
	ReactDOM.render(<common.CourseStream
		courseApiFunc = {Courses.completedCourses}
		caption = {'Classes you have finished'}
		header = {'History'}
		column_size = {12}
		id = {'completed'}
		type = {'completed'}
		/>, document.getElementById('previous_courses'));
	ReactDOM.render(<common.CourseStream
		column_size = {12}
		header = {'Random'}
		id = {'popular'}
		type = {'random'}
		courseApiFunc = {User.discoveriesForType.bind(null, 'random')}
	/>, document.getElementById('popular'));
	ReactDOM.render(<common.CourseStream
		column_size = {12}
		header = {'General Education'}
		id = {'breadth'}
		type = {'ge'}
		courseApiFunc = {User.discoveriesForType.bind(null, 'ge')}
	/>, document.getElementById('breadth'));
}

function teacherMain () {

}

export function _init() {
	hideBlocks();
	selectTabToDisplayMobile();
	selectTabToDisplay();
	initBlock();
	switch(window.USER_META['role']) {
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