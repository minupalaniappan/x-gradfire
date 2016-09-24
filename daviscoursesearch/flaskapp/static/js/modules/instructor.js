import * as common from 'common'

var CourseTaught = React.createClass({
	render: function () {
		var frequency = this.props.course[1].length;
		var currentlyTeaching = false;
		return (
			<div>

				<li className="course">
					<a className="course-title" href="">
						<span>{ this.props.course[0][0] + this.props.course[0][1] }</span>: { this.props.course[0][2] }
					</a>
					<div className = "terms">
					{this.props.course[1].map(function(section) {
						if (section['is_current'])
							currentlyTeaching = true;
						var timeline;
						if (section['is_current'])
							timeline = 'Currently teaching, ' + "along with " + frequency + " times in the past";
						else
							timeline = 'Taught ' + frequency + " times in the past";
						return ();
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