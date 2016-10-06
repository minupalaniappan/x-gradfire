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
		return (
			<div className = "course-cell">
				<p>{this.props.subject}{this.props.number}</p>
				<span>{this.props.title}</span>
			</div>
		);
	}
});

export var SavedList = React.createClass({
	render: function () {
		var saved = [];
		var units = 0;
		window.ADDED_COURSES.forEach((entry) => {
			units += entry['units_low'];
			saved.push(<Course {...entry} key={common.createReactRootIndex()} type={'follow'}/>);
		});
		return (
			<div>
				<p className = "profile-header">Following</p>
				<div>
					<div className = "course-cell-body">
						{saved}
					</div>
				</div>
			</div>
		);
	}
});

export var CompletedList = React.createClass({
	getInitialState: function () {
		return ({
			type: 'latest'
		})
	},
	changeOrder: function (event) {
		this.setState({
			type: event.target.getAttribute("value")
		})
	},
	render: function () {
		var completed = [];
		var units = 0;
		window.completed_courses.forEach((entry) => {
			units += entry['units_low'];
			completed.push(<Course {...entry} key={common.createReactRootIndex()} type={'completed'}/>);
		});
		if (this.state.type === 'latest')
			completed = completed.reverse();
		return (
			<div>
				<p className = "profile-header">{units} completed units</p>
				<div>
					<div className = "tabs-sort">
	                  <li value = "latest" id = "latest" className={(this.state.type === 'latest' ? 'selected' : null)} onClick={this.changeOrder}>latest</li>
	                  <li value = "earliest" id = "earliest" className={(this.state.type === 'earliest' ? 'selected' : null)} onClick={this.changeOrder}>earliest</li>
	                </div>
					<div className = "course-cell-body">
						{completed}
					</div>
				</div>
			</div>
		);
	}
});
