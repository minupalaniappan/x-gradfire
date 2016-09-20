import * as common from 'common'
import * as update from 'update'

var Course = React.createClass({
	getDefaultProps: function() {
	    return ({
	      unanswered_question_count: '',
	      answer_count:''
	    });
  	},
	render: function () {
		var statistic;
		if (this.props.type === 'follow')
			statistic = (<p>{this.props.answer_count} <span>total answers</span></p>);
		else
			statistic = (<p><span>Answer </span>{this.props.unanswered_question_count}<span> question(s)</span></p>);
		return (
			<div className = "course-my">
				<p className = "course-title">{this.props.subject}{this.props.number}: <span>{this.props.title}</span></p>
				<div className = "course-stats">
					{ statistic }
				</div>
			</div>
		);
	}
});

var SavedList = React.createClass({
	render: function () {
		var saved = [];
		var units = 0;
		window.ADDED_COURSES.forEach((entry) => {
			units += entry['units_low'];
			saved.push(<Course {...entry} key={common.createReactRootIndex()} type={'follow'}/>);
		});
		return (
		<div>
			<h3 className="page-title">Following</h3><p className = "units">{units} units</p>
			{saved}
		</div>
		);
	}
});

var CompletedList = React.createClass({
	render: function () {
		var completed = [];
		var units = 0;
		window.completed_courses.forEach((entry) => {
			units += entry['units_low'];
			completed.push(<Course {...entry} key={common.createReactRootIndex()} type={'completed'}/>);
		});
		return (
			<div>
				<h3 className="page-title">Completed</h3><p className = "units">{units} units</p>
				{completed}
			</div>
		);
	}
});


export function _init() {
	ReactDOM.render(<SavedList />, document.getElementById('saved_courses'));
	ReactDOM.render(<CompletedList />, document.getElementById('previous_courses'));
}