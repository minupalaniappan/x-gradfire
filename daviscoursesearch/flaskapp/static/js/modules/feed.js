import * as common from 'common'

export var RecentQuestions = React.createClass({
	render: function () {
		var recentquestions = [];
		var data = window.recentQuestions;
		data.forEach(question => {
			question.deleteQuestion = function () {};
		    recentquestions.push(<common.Question {...question} />)
		});
		return (
			<div>
				{ recentquestions }
			</div>
		)

	}
});

export var RelatedAnswers = React.createClass({
	render: function () {
		var recentanswers = [];
		var data = window.answersRelevantToSchedule;
		data.forEach(answer => {
			recentanswers.push(<common.SingleAnswer answer = {answer} />);
		});
		return (
			<div>
				{ recentanswers }
			</div>
		)
	}
});

export function _init() {
	ReactDOM.render(<RecentQuestions />, document.getElementsByClassName("questions-list")[0]);
  	ReactDOM.render(<RelatedAnswers />, document.getElementsByClassName("answers-list")[0]);
}