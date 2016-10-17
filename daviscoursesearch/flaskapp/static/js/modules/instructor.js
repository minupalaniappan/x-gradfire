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
			term_history = (<p className="small"><p className="tab heavy">{'Currently teaching'}</p></p>);
		else
			term_history = (<p className="small">{ 'Taught ' + frequency + " times in the past" }</p>);

		return (
			<div className = "column-3 margin-1">
				<li className="column-12 card-col padding-1 center">
					<div className = "column-12">
						<a href="">
							<span>{ this.props.course[0][0] + this.props.course[0][1] }</span>: { this.props.course[0][2] }
						</a>
						<div className = "column-12 padding-1">
							{ term_history }
				        </div>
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