import * as common from 'common'

var CourseTaught = React.createClass({
	propTypes: {
		sections: React.PropTypes.array.isRequired
	},
	render: function () {
		var frequency = this.props.sections.length, term_history, currentlyTeaching = false;
		this.props.sections.forEach((section) => {
			if (section['is_current'])
				currentlyTeaching = true;
				return;
		});

		if (currentlyTeaching)
			term_history = (<p className="tab heavy">{'Currently teaching'}</p>);
		else
			term_history = (<p className="small">{ 'Taught ' + frequency + " times in the past" }</p>);

		const course = this.props.sections[0]; // Any section will do
		return (
			<div className = "column-3 margin-1">
				<li className="column-12 card-col padding-1 center">
					<div className = "column-12">
						<a href={course['url']}>
							<span>{ course['subject'] + course['number'] }</span>: { course['title'] }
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
			courses.push(<CourseTaught key={common.createReactRootIndex()} sections={course[1]}/>);
		});
		return (
			<div>{courses}</div>
		);
	}
});

export function _init() {
	ReactDOM.render(<CoursesTaught />, document.getElementsByClassName('term-list')[0]);
}