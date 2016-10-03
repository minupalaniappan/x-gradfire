import * as common from 'common'
import * as update from 'update'
import * as mycourses from 'mycourses'
import { Questions, Courses, Advice} from 'api'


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
			document.getElementById(event.target.getAttribute("value")).style.display = 'block';
		});
	});
}

export function _init() {
	selectTabToDisplay();
	const studentThoughts = <common.PaginatedAdvice
		adviceApiFunc={Advice.forSavedCourses}
		title={'Student advice'}/>
	const unansweredByUser = <common.PaginatedQuestions
		questionApiFunc={Questions.unansweredByUser}
		title={'Answer questions'} hideSave={true} showBadges={true}/>
	/*const followedCourses = <common.PaginatedQuestions
		questionApiFunc={Courses.savedCoursesWithQuestions}
		title={'Followed courses'} hideSave={true} showBadges={true}/>*/
	const answersForMe = <common.PaginatedQuestions
		questionApiFunc={Questions.relevantAnswers}
		title={'Answers for me'} hideSave={false} showBadges={true}/>

	ReactDOM.render(studentThoughts, document.getElementById("followed_courses"));
	ReactDOM.render(unansweredByUser, document.getElementById("questions_you_can_answer"));
	//ReactDOM.render(followedCourses, document.getElementById('followed_courses'));
	ReactDOM.render(answersForMe, document.getElementById('answers_for_me'));
	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('completed_courses'));
}