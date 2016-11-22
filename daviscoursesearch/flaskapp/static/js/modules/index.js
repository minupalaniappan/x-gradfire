import * as common from 'common'
import * as graph from 'graph'

export var _init = function() {
	ReactDOM.render(<common.AutocompleteSearch key={common.createReactRootIndex()} />, document.getElementById('homeSearch'));
	ReactDOM.render(<common.CourseCatalog departments={window.SUBJECTS_AND_CLASSES} />, document.getElementById('subjectsandcourses'));
}