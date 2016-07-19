import * as common from 'common'

function answerId()  {
    var lastQueryComponent = window.location.pathname.split('/').pop();
    return lastQueryComponent.replace(/[^\d]/g, ''); // strip any query string to isolate the answer ID
}

export var placeAnswer = function () {
	window.question = JSON.parse(document.getElementById('question_json').textContent);
    window.answer = window.question.answers.find(ans => ans['id'] == answerId());
    var aProps = {
	    answer: answer['answer'],
	    question: 'This is dummy data for the question',
	    subject: 'XXX',
	    number: 'YYY',
	    timestamp: 'ZZZ',
	    votes: answer['votes'],
	    contributor: answer['answerer'],
	    role: answer['role'],
	    commenttimestamp: answer['timestamp'],
	    cid: answer['id'],
	    hasVoted: answer['user_voted'],
	    url: answer['url']
	}
	var elem = (<common.SingleAnswer {...aProps} />);
	ReactDOM.render(elem, document.getElementsByClassName('answers-list')[0]);
}

export var _init = function() {
	placeAnswer();
}