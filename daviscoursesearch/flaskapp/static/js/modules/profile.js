import * as common from 'common'
import * as update from 'update'
import * as mycourses from 'mycourses'
import { Questions } from 'api'

Questions.askedByUser((questions) => console.log(questions))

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
			data: null
		});
	},
	fetchAnswers: function(callback) {
		Questions.answeredByUser((answers) => {
			var components = answers.map((answer) => <common.Question key={common.createReactRootIndex()} {...answer}/>);
			callback(components)
		});
	},
	renderAnswers: function () {
		var answers = this.fetchAnswers((elems)=> {
			this.setState({
				data: elems
			});
		});
	},
	componentDidMount: function () {
		console.log("hit");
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
			data: null
		});
	},
	fetchQuestions: function(callback) {
		Questions.askedByUser((questions) => {
			var components = questions.map((question) => <common.Question key={common.createReactRootIndex()} {...question}/>);
			callback(components)
		});
	},
	renderQuestions: function () {
		var questions = this.fetchQuestions((elems)=> {
			this.setState({
				data: elems
			});
		});
	},
	componentDidMount: function () {
		this.renderQuestions();
	},
	render: function () {
		return (
			<div>
				{this.state.data}
			</div>
		);
	}
});

export function _init() {
	selectTabToDisplay();
	ReactDOM.render(<mycourses.SavedList />, document.getElementById('saved_courses'));
	ReactDOM.render(<mycourses.CompletedList />, document.getElementById('completed_courses'));
	ReactDOM.render(<YourAnswers />, document.getElementById('your_answers'));
	ReactDOM.render(<YourQuestions />, document.getElementById('your_questions'));
}