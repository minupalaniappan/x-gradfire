import * as common from 'common'

export var RecentQuestions = React.createClass({
	render: function () {
		var recentquestions = [];
		var data = window.recentQuestions;
		data.forEach(function (val) {
			var qProps = {
		        subject: val['subject'],
		        number: val['number'],
		        votes: val['votes'],
		        timestamp: val['timestamp'],
		        userAnswered: val['user_answered'],
		        hasSkip: false,
		        id: val['id'],
		        answers: 0,
		        userid: val['user_id'],
		        question: val['question'],
		        url: val['url']
		    }
		    recentquestions.push(<common.Question {...qProps} />)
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
		data.forEach(function (val) {
			var aProps = {
		        answer: val['answer'],
		        question: 'This is dummy data for the question',
		        subject: 'XXX',
		        number: 'YYY',
		        timestamp: 'ZZZ',
		        votes: val['votes'],
		        contributor: val['answerer'],
		        role: val['role'],
		        commenttimestamp: val['timestamp'],
		        cid: val['id'],
		        hasVoted: val['user_voted'],
		        url: val['url']
		    }
		    recentanswers.push(<common.SingleAnswer {...aProps} />)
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