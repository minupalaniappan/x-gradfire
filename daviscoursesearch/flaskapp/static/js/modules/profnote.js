import * as common from 'common'

import {Draft} from '../lib/Draft'


const {Editor,EditorState, RichUtils, inlineTags} = Draft
export var profNote = React.createClass({
	getDefaultProps: function () {
		return ({
			tools: [
				{label: 'b', value: 'BOLD'},
				{label: 'code', value: 'CODE'},
				{label: 'del', value: 'STRIKETHROUGH'},
				{label: 'i', value: 'ITALIC'},
				{label: 'u', value: 'UNDERLINE'}
			]
		})
	},
	getInitialState: function () {
		return ({
			editorState: EditorState.createEmpty()
		});
	},
	_onStyleClick(tooltip) {
	    this.onChange(RichUtils.toggleInlineStyle(this.state.editorState, tooltip));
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
					{this.props.tools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {this._onStyleClick.bind(this, style.value, null)}
		                className = {"editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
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

