import * as common from 'common'

var CourseTaught = React.createClass({
	render: function () {
		return (
			<div>

				<li className="course">
					<a className="course-title" href="">

						<span>{ this.props.course[0][0] + this.props.course[0][1] }</span>: { this.props.course[0][2] }
					</a>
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