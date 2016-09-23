import * as common from 'common'

var CourseTaught = React.createClass({
	render: function () {
		return (
			<div>

				<li className="course">
					<a className="course-title" href="">
						<span>{ this.props.course[0][0] + this.props.course[0][1] }</span>: { this.props.course[0][2] }
					</a>
					<div className = "terms">
					{this.props.course[1].map(function(section) {
						var avg_grade = section['avg_grade_letter']
						if (!avg_grade)
							avg_grade = 'Not available'

						return (<p key={common.createReactRootIndex()}>{section['term_month'] + "," + section['term_year'] + ": " + avg_grade}</p>);
			        })}
			        </div>
				</li>
			</div>
		);
	}
});

var CoursesTaught = React.createClass({
	render: function () {
		var courses = [];
		window.taught.forEach((course) => {
			courses.push(<CourseTaught key={common.createReactRootIndex()} course={course}/>);
		});
		return (
			<div>{courses}</div>
		);
	}
});

export function _init() {
	ReactDOM.render(<CoursesTaught />, document.getElementsByClassName('term-list')[0]);
}