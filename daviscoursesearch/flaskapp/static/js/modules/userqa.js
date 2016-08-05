import * as common from 'common'
import * as update from 'update'

export var UserQA = React.createClass({
	getInitialState: function () {
		return ({
			filter: 'all',
			sort: 'recent',
			content: JSON.parse(JSON.stringify(this.props.content))
		});
	},
	deleteQuestion: function (id) {
	    this.setState({
	      content: update.deleteItem(this.state.content, id)
	    }, common.delQuestion(id));
	},
	changeFilter: function (event) {
		this.setState({
			filter: event.target.getAttribute("data")
		});
	},
	changeSort: function (event) {
		this.setState({
			sort: event.target.getAttribute("data")
		});
	},
 	renderContent: function () {
		var elements = [];
		var content = this.state.content;

		if (this.state.filter !== 'all')
			content = update.filterQA(content, this.state.filter);
		content = update.sortQA(content, this.state.sort);

		content.forEach(item => {
			switch (item.type) {
				case 'question':
					item.answers = [];
					item.hasSkip = false;
      				item.deleteQuestion = this.deleteQuestion;
					elements.push(<common.Question {...item}/>);
					break;
				case 'answer':
					elements.push(<common.SingleAnswer answer = {item}/>);
					break;
				default:
					break;

			}
		});

		return (elements);
	},
	render: function () {
		var content = this.renderContent();
		return (
			<div>
				<sidebar className="main-inner-col">
					<nav>
						<ul className="nav show">
				            <label>Show</label>
				            <li style={(this.state.filter === 'all') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeFilter} data = {'all'}>All</a>
				            </li>
				            <li style={(this.state.filter === 'myquestions') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeFilter} data = {'myquestions'}>My Questions</a>
				            </li>
				            <li style={(this.state.filter === 'myanswers') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeFilter} data = {'myanswers'}>My Answers</a>
				            </li>
				            <li style={(this.state.filter === 'saved') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeFilter} data = {'saved'}>Saved</a>
				            </li>
				        </ul>
				        <ul className="nav courses">
			                <label>Courses</label>
			            </ul>
			        </nav>
			        <nav>
						<ul className="nav sort-by">
				            <label>Sort by</label>
				            <li style={(this.state.sort === 'recent') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeSort} data = {'recent'}>Recent</a>
				            </li>
				            <li style={(this.state.sort === 'votes') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeSort} data = {'votes'}>Votes</a>
				            </li>
				            <li style={(this.state.sort === 'answers') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeSort} data = {'answers'}>Answers</a>
				            </li>
				        </ul>
			        </nav>
			    </sidebar>
				<section className="main-content user-qa-list main-inner-col">
			        <section className="page-header">
			            <h3 className="page-title">My Questions &amp; Answers</h3>
			        </section>
			        <div className="listings">
			        	{ content }
			        </div>
		    	</section>
			</div>
		)
	}
});

export function _init() {
	var contributions = JSON.parse(JSON.stringify(window.contributions));
	ReactDOM.render(<UserQA content={contributions}/>, document.getElementsByClassName("main-inner clearfix")[0]);
}