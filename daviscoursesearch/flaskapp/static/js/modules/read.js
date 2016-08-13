import * as common from 'common'
import * as update from 'update'
import * as userqa from 'userqa'

export function _init() {
	var answers = JSON.parse(JSON.stringify(window.answers));
	ReactDOM.render(<userqa.UserQA content={answers} isWrite={true} title={'Read responses'}/>, document.getElementsByClassName("main-inner clearfix")[0]);
}