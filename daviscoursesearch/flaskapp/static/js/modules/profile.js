import * as common from 'common'
import * as update from 'update'
import * as mycourses from 'mycourses'
import { Questions } from 'api'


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

export var YourAnswers = React.createClass({
	getInitialState: function() {
		return ({
			data: null,
			saved_questions_data: null
		});
	},
	renderAnswers: function () {
		Questions.answeredByUser((answers) => {
			console.log(answers);
			var components = answers.map((answer) => <common.Question key={common.createReactRootIndex()} {...answer}/>);
			this.setState({
				data: components,
			});
		});
	},
	componentDidMount: function () {
		this.renderAnswers();
	},
	render: function () {
		return (
			<div>
				{this.state.data}
			</div>
		);
	}
});

export var YourQuestions = React.createClass({
	getInitialState: function() {
		return ({
			my_questions_data: null
		});
	},
	renderQuestions: function () {
		Questions.askedByUser((questions) => {
			var components = questions.map((question) => <common.Question key={common.createReactRootIndex()} {...question}/>);
			this.setState({
				my_questions_data: components
			});
		});
	},
	componentDidMount: function () {
		this.renderQuestions();
	},
	render: function () {
		return (
			<div>
				{this.state.my_questions_data}
			</div>
		);
	}
});

export var YourSavedQuestions = React.createClass({
	getInitialState: function() {
		return ({
			data: null
		});
	},
	renderSavedQuestions: function () {
		Questions.savedQuestions((savedquestions) => {
			var components = savedquestions.map((savedquestion) => <common.Question key={common.createReactRootIndex()} {...savedquestions}/>);
			this.setState({
				data: components
			});
		});
	},
	componentDidMount: function () {
		this.renderSavedQuestions();
	},
	render: function () {
		return (
			<div>
				{this.state.data}
			</div>
		);
	}
});

export var MyQuestions = React.createClass({
	render: function () {
		return (
			<div>
				<YourQuestions />
				<YourSavedQuestions />
			</div>
		)
	}
})

export function _init() {
	selectTabToDisplay();
	ReactDOM.render(<common.PaginatedQuestions questionApiFunc={Questions.unansweredByUser} title={'Answer questions'} />, document.getElementById("questions_you_can_answer"));
	ReactDOM.render(<YourAnswers />, document.getElementById('read_the_latest'));
	ReactDOM.render(<MyQuestions />, document.getElementById('questions_you_should_read'));
	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('completed_courses'));
}