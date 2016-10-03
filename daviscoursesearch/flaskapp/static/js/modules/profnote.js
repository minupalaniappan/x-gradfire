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
		switch (command) {
			case 'h1':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-one'));
				break;
			case 'h2':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-two'));
				break;
			case 'h3':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-three'));
				break;
			case 'h4':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-four'));
				break;
			case 'h5':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-five'));
				break;
			case 'h6':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'header-six'));
				break;
			case 'UL':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'unordered-list-item'));
				break;
			case 'OL':
				this.onChange(RichUtils.toggleBlockType(this.state.editorState, 'ordered-list-item'));
				break;
			case 'save':
				console.log('save');
				break;
			default:
				const newState = RichUtils.handleKeyCommand(this.state.editorState, command);
				if (newState) {
			      this.onChange(newState);
			      return 'handled';
			    }
		    	return 'not-handled';
				break;
		}
	},
	myKeyBindingFn: function (e) {
	  e.preventDefault();
	  switch (e.keyCode) {
	  	case (49 && hasCommandModifier(e)):
	  		return ('h1');
	  		break;
	  	case (50 && hasCommandModifier(e)):
	  		return ('h2');
	  		break;
	  	case (51 && hasCommandModifier(e)):
	  		return ('h3');
	  		break;
	  	case (52 && hasCommandModifier(e)):
	  		return ('h4');
	  		break;
	  	case (53 && hasCommandModifier(e)):
	  		return ('h5');
	  		break;
	  	case (54 && hasCommandModifier(e)):
	  		return ('h6');
	  		break;
	  	case (85 && hasCommandModifier(e)):
	  		return ('UL');
	  		break;
	  	case (79 && hasCommandModifier(e)):
	  		return ('OL');
	  		break;
	  	case (83 && hasCommandModifier(e)):
	  		return ('save');
	  		break;
	  	default:
	  		return (getDefaultKeyBinding(e));
	  		break;
	  }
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
        	console.log("hit");
        	className += ' RichEditor-hidePlaceholder';
        }


      	var contentState = editorState.getCurrentContent();
      	if (!contentState.hasText()) {
        	if (contentState.getBlockMap().first().getType() !== 'unstyled') {
          		className += ' RichEditor-hidePlaceholder';
        	}
      	}
      	console.log
		return (
			<div>
				<div className = "tool-set">
					{this.props.inlineTools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {this._onStyleClick.bind(this, style.value, null)}
		                className = {(currentStyle.has(style.value)) ? "editor-button " + style.label + " active" : "editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
		            {this.props.exclusiveTools.map((style) =>
		              <button
		              	key = {style.label}
		              	onClick= {this._onStyleClick.bind(this, style.value, true, null)}
		                className = {(style.value === blockType) ? "editor-button " + style.label + " active" : "editor-button " + style.label}
		                >
		                {style.label}
		                </button>
		            )}
				</div>
				<div className={className} onClick={this.focus}>
					<Editor editorState={this.state.editorState}
							handleKeyCommand={this.handleKeyCommand}
							keyBindingFn={this.myKeyBindingFn}
							onChange={this.onChange}
							placeholder={'Pinned professor notes for this class'}
							spellCheck = {true}
							customStyleMap={colorStyleMap}
							ref = {'editor'}/>
				</div>
			</div>
		);
	}
});