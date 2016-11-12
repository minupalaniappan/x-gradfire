import * as common from 'common'
import * as cards from 'cards'


export var CoursesTaught = React.createClass({
	fetchCourses: function () {
		var courses = window.taught.map((course, index) => {
			var isCurrent;
			course[1].forEach((element) => {(element.is_current) ? (isCurrent = true) : ( isCurrent = false)}); 
			return ({
				subject: course[0][0], 
				number: course[0][1], 
				title: course[0][2],
				frequency: course[1].length, 
				current: isCurrent,
				url: course[1][0].url
			})
		}); 
		return (courses);
	}, 
	render: function () {
		var rows = this.fetchCourses(); 
		var renderedRows = rows.map((result, index) => {
			return (
				<cards.Template key={common.createReactRootIndex()}
								{...result}
	                            datapoints={[result.frequency, result.isCurrent]}/>
			)
		});
		return (
			<div>{renderedRows}</div>
		)
	}
}); 

export var _init = function() { 
	ReactDOM.render(<CoursesTaught />, document.getElementById('term-list'));
}