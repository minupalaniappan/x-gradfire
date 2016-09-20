import * as common from 'common'
import * as update from 'update'

var Course = React.createClass({
	render: function () {
		return (
			<div>
				<p>{this.props.subject}{this.props.number}: {this.props.description}</p>
				<p>25 new questions</p>
				<p>4 new questions</p>
			</div>
		);
	}
});

export function _init() {
	//ReactDOM.render(document.getElementById('saved_courses'));
	//ReactDOM.render(document.getElementById('previous_courses'));
}