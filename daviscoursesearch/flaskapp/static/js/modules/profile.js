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
			console.log(event.target.dataset);
			document.getElementById(event.target.dataset.name).style.display = 'block';
		});
	});
}

export function _init() {
	selectTabToDisplay();

	const studentThoughts = <common.PaginatedAdvice
		adviceApiFunc={Advice.forSavedCourses}
		title={'Student advice'}/>
	const answersForMe = <common.PaginatedQuestions
		questionApiFunc={Questions.relevantAnswers}
		title={'Answers for me'} hideSave={false} showBadges={true}/>
	const contentContainer = (<div>{answersForMe}{studentThoughts}</div>);
	console.log(contentContainer);
	ReactDOM.render(contentContainer, document.getElementById('content'));



	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('completed_courses'));
}