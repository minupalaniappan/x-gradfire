import * as common from 'common'

export var placeQuestion = function () {
	var question = window.question;
    var questionprops = {
        subject: question['subject'],
        number: question['number'],
        votes: question['votes'],
        timestamp: question['timestamp'],
        userAnswered: question['user_answered'],
        hasSkip: false,
        id: question['id'],
        userid: question['user_id'],
        answers: question['answers'],
        question: question['question']
    }
    var elem = (<common.Question {...questionprops}/>);
    ReactDOM.render(elem, document.getElementsByClassName('questions-list')[0]);
}

export var _init = function() {
	placeQuestion();
}