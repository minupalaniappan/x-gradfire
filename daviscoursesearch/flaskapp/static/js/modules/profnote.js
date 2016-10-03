import * as common from 'common'

import {Draft} from '../lib/Draft'

export const colorStyleMap = {
    headerOne: {
      fontWeight: '700',
      fontSize: '30px',
      color: '#333',
    },
    headerTwo: {
      fontWeight: '700',
      fontSize: '23px',
      color: '#787878',
    },
    headerThree: {
      fontWeight: '400',
      fontSize: '19px',
      color: '#B5B5B5',
    },
    headerFour: {
      fontWeight: '400',
      fontSize: '15px',
      color: '#2E2E2E',
    },
    block: {
      color: 'rgba(0, 0, 255, 1.0)',
    },
    unorderedList: {
    	listStyleType: 'circle',
    },
    orderedList: {
    	listStyleType: 'decimal',
    },
};

export const keyCodes = {
	49: 'h1',
	50: 'h2',
	51: 'h3',
	52: 'h4',
	53: 'h5',
	54: 'h6',
	85: 'ol',
	79: 'ul',
	83: 'save'
}


const {Editor,EditorState, RichUtils, inlineTags, getDefaultKeyBinding, KeyBindingUtil} = Draft
const {hasCommandModifier} = KeyBindingUtil;

export var profNote = React.createClass({
	getDefaultProps: function () {
		return ({
			inlineTools: [
				{label: 'Bold', value: 'BOLD'},
				{label: 'Code', value: 'CODE'},
				{label: 'Strike', value: 'STRIKETHROUGH'},
				{label: 'Italic', value: 'ITALIC'},
				{label: 'Underline', value: 'UNDERLINE'},
			],
			exclusiveTools: [
				{label: 'H1', value: 'header-one'},
		        {label: 'H2', value: 'header-two'},
		        {label: 'H3', value: 'header-three'},
		        {label: 'H4', value: 'header-four'},
		        {label: 'H5', value: 'header-five'},
		        {label: 'H6', value: 'header-six'},
		        {label: 'Blockquote', value: 'blockquote'},
		        {label: 'UL', value: 'unordered-list-item'},
		        {label: 'OL', value: 'ordered-list-item'},
			]
		})
	},
	getInitialState: function () {
		return ({
			editorState: EditorState.createEmpty(),
			readOnly: false
		});
	},
	_onStyleClick(tooltip, isExclusive) {
		if (isExclusive) {
          this.onChange(RichUtils.toggleBlockType(this.state.editorState, tooltip));
		}
		else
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
	_swapReadOnly: function () {
		this.setState({
			readOnly: !this.state.readOnly
		});
	},
	myKeyBindingFn: function (e) {
	  if (hasCommandModifier(e)) {
	  		if (keyCodes[e.keyCode]) {
	  			if (keyCodes[e.keyCode] === 'save') {
	  				//var plainText = editorState.getCurrentContent().getPlainText();
	  				e.preventDefault();
	  				this.setState({
	  					readOnly: !this.state.readOnly
	  				})
	  			}
	  			else
	  				return (keyCodes[e.keyCode]);
	  		}
	  		return (getDefaultKeyBinding(e));
	  }
	  return (getDefaultKeyBinding(e));

	},
	onChange: function (editorState) {
		this.setState({editorState});
	},
	focus:function () {
	},
	render: function () {
		var editorState = this.state.editorState;
		let className = 'RichEditor-editor';
		var currentStyle = editorState.getCurrentInlineStyle();
		var contentState = editorState.getCurrentContent();
		var blockType = editorState
        .getCurrentContent()
        .getBlockForKey(editorState.getSelection().getStartKey())
        .getType()

        if (editorState.getCurrentInlineStyle().size || RichUtils.getCurrentBlockType(editorState) !== 'unstyled') {
        	className += ' RichEditor-hidePlaceholder';
        }

      	var contentState = editorState.getCurrentContent();

      	if (!contentState.hasText()) {
        	if (contentState.getBlockMap().first().getType() !== 'unstyled') {
          		className += ' RichEditor-hidePlaceholder';
        	}
      	}
		return (
			<div>
				<div className = "tool-set">

					{this.props.inlineTools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {(!this.state.readOnly) ? this._onStyleClick.bind(this, style.value, null) : null}
		                className = {(currentStyle.has(style.value)) ? "editor-button " + style.label + " active" : (this.state.readOnly) ? "inactive" : "editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
		            {this.props.exclusiveTools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {(!this.state.readOnly) ? this._onStyleClick.bind(this, style.value, true, null) : null}
		                className = {(style.value === blockType) ? "editor-button " + style.label + " active" : (this.state.readOnly) ? "inactive" : "editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
		            <button
		              	onClick= {this._swapReadOnly.bind(this, null)}
		                className = {(this.state.readOnly) ? "readOnlyActive":"readOnly"}
		                >
	                {(this.state.readOnly) ? "Edit":"Save"}
	                </button>
				</div>
				<div className={className} onClick={this.focus}>
					<Editor editorState={this.state.editorState}
							handleKeyCommand={this.handleKeyCommand}
							keyBindingFn={this.myKeyBindingFn}
							onChange={this.onChange}
							placeholder={'Pinned professor notes for this class'}
							spellCheck = {true}
							customStyleMap={colorStyleMap}
							readOnly={this.state.readOnly}
							ref = {'editor'}/>
				</div>
			</div>
		);
	}
});

export var profNoteToStudent = React.createClass({
	getInitialState: function () {
		return ({

		});
	},
	render: function () {
		return (
			<div className = "profNoteToStudent">
				<p>Fetch markdown for API here</p>
			</div>
		)
	}
})