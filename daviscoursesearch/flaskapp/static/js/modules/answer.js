
function answerId()  {
    var lastQueryComponent = window.location.pathname.split('/').pop();
    return lastQueryComponent.replace(/[^\d]/g, ''); // strip any query string to isolate the answer ID
}

export var _init = function() {
    window.question = JSON.parse(document.getElementById('question_json').textContent);
    window.answer = window.question.answers.find(ans => ans['id'] == answerId());
}