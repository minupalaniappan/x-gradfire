import * as common from 'common'
import * as update from 'update'
import * as userqa from 'userqa'

export function _init() {
  ReactDOM.render(<userqa.UserQA content={window.QUESTIONS} isWrite={false} title={'Answer questions'} />, document.getElementById("feed"));
}