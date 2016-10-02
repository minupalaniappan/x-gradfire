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
	focus:function () {
		this.refs.editor.focus();
	},
	render: function () {
		var currentStyle = this.state.editorState.getCurrentInlineStyle();
		var contentState = this.state.editorState.getCurrentContent();

		if (!contentState.hasText()) {
			console.log("hi");
	        if (contentState.getBlockMap().first().getType() !== 'unstyled') {
	          className += ' RichEditor-hidePlaceholder';
	        }
	    }
		return (
			<div>
				<div className = "tool-set">
					{this.props.tools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {this._onStyleClick.bind(this, style.value, null)}
		                className = {(currentStyle.has(style.value)) ? "editor-button " + style.label + " active" : "editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
				</div>
				<div onClick={this.focus}>
					<Editor editorState={this.state.editorState}
							handleKeyCommand={this.handleKeyCommand}
							onChange={this.onChange}
							placeholder={'Pinned professor notes for this class'}
							spellCheck = {true}
							ref = {'editor'}/>
				</div>
			</div>
		);
	}
});

