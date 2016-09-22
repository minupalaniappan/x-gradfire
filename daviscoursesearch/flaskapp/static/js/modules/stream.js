import * as common from 'common'
import { Questions } from 'api'

export function _init() {
  ReactDOM.render(<common.PaginatedQuestions questionApiFunc={Questions.unansweredByUser} title={'Answer questions'} />, document.getElementById("stream"));
}