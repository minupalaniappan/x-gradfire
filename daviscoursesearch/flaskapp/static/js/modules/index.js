import * as common from 'common'
import * as graph from 'graph'

export var _init = function() {
	common.fetchGrades("CHE", "002A", (data) => {
		  console.log(data);	
	      ReactDOM.render(<graph.BarChartAggregate labels={Object.keys(data)} counts={Object.values(data)}/>, document.getElementById('example-chart'));
	});
	ReactDOM.render(<common.AutocompleteSearch key={common.createReactRootIndex()} />, document.getElementById('homeSearch'));
	ReactDOM.render(<common.CourseCatalog departments={window.SUBJECTS_AND_CLASSES} />, document.getElementById('subjectsandcourses'));
}