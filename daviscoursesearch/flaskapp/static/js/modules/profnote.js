import * as common from 'common'

import {Draft} from '../lib/Draft'


const {Editor,EditorState, RichUtils} = Draft
export var profNote = React.createClass({
	getInitialState: function () {
		return ({
			editorState: EditorState.createEmpty()
		});
	},
	_onBoldClick() {
	    this.onChange(RichUtils.toggleInlineStyle(this.state.editorState, 'BOLD'));
	},
	handleKeyCommand(command) {
		const newState = RichUtils.handleKeyCommand(this.state.editorState, command);
		if (newState) {
	      this.onChange(newState);
	      return 'handled';
	    }
    	return 'not-handled';
	},
	onChange: function (editorState) {
		this.setState({editorState});
	},
	render: function () {
		return (
			<div>
				<div className = "tool-set">
					<button onClick={this._onBoldClick.bind(this, null)} className = "editor-button bold">B</button>
				</div>
				<Editor editorState={this.state.editorState}
						handleKeyCommand={this.handleKeyCommand}
						onChange={this.onChange}
						placeholder={'Pinned professor notes for this class'}
						spellCheck = {true}/>
			</div>
		);
	}
});

