import * as common from 'common'
import * as update from 'update'
import * as userqa from 'userqa'

export function _init() {
	var questions = JSON.parse(JSON.stringify(window.questions));
	ReactDOM.render(<userqa.UserQA content={questions} isWrite={false} title={'Answer questions'} />, document.getElementsByClassName("main-inner clearfix")[0]);
}
