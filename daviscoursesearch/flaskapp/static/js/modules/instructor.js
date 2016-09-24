import * as common from 'common'

var CourseTaught = React.createClass({
	render: function () {
		var frequency = this.props.course[1].length, term_history, currentlyTeaching = false;
		this.props.course[1].forEach((section) => {
			if (section['is_current'])
				currentlyTeaching = true;
				return;
		});

		if (currentlyTeaching)
			term_history = (<p><span className = "current_instructor">{'Currently teaching, '}</span>{ "along with " + frequency + " times in the past" }</p>);
		else
			term_history = (<p>{ 'Taught ' + frequency + " times in the past" }</p>);

		return (
			<div>
				<li className="course">
					<a className="course-title" href="">
						<span>{ this.props.course[0][0] + this.props.course[0][1] }</span>: { this.props.course[0][2] }
					</a>
					<div className = "terms">
						{ term_history }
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