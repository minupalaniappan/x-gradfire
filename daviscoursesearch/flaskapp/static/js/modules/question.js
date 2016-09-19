import * as common from 'common'

export var _init = function() {
	ReactDOM.render(<common.SingleQuestion {...window.question} />, document.getElementById('question-slug'));
}