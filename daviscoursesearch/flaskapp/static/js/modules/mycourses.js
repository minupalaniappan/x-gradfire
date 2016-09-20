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
			<div>
				<p>{this.props.subject}{this.props.number}: {this.props.description}</p>
				<p>{this.props.unanswered_question_count}</p><p>{this.props.answer_count}</p>
			</div>
		);
	}
});

var SavedList = React.createClass({
	render: function () {
		var saved = [];
		window.ADDED_COURSES.forEach((entry) => {
			saved.push(<Course {...entry} key={common.createReactRootIndex()}/>);
		});
		return (<div>{saved}</div>);
	}
});

var CompletedList = React.createClass({
	render: function () {
		var completed = [];
		window.completed_courses.forEach((entry) => {
			completed.push(<Course {...entry} key={common.createReactRootIndex()}/>);
		});
		return (<div>{completed}</div>);
	}
});


export function _init() {
	ReactDOM.render(<SavedList />, document.getElementById('saved_courses'));
	ReactDOM.render(<CompletedList />, document.getElementById('previous_courses'));
}