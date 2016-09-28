import * as common from 'common'

'use strict';
const {Editor, EditorState} = Draft;

export var profNote = React.createClass({
	getInitialState: function () {
		return ({
			editorState: EditorState.createEmpty()
		});
	},
	onChange: function (editorState) {
		this.setState({editorState})
	},
	render: function () {
		return (<Editor editorState={this.state.editorState} onChange={this.onChange} />);
	}
});

