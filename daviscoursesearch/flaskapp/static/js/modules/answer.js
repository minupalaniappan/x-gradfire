import * as common from 'common'

export var _init = function() {
	ReactDOM.render(<common.SingleAnswer question={window.question} answerId={window.answer_id}/>, document.getElementById('answer-slug'));
}