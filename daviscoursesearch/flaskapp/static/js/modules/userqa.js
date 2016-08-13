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
	delete: function (id) {
	    this.setState({
	      content: update.deleteItem(this.state.content, id)
	    }, () => {
	    	if (!this.props.isWrite)
	    		common.delQuestion(id);
	    	else
	    		common.delAnswer(id);
	    });
	},
	deleteAnswerAfterRespond(id, reactElement, response) {
		if (response)
	      common.addAnswer(response, id, (payload) => {
	        this.setState({
			    content: update.deleteItem(this.state.content, id)
			});
	      });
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
		var content = this.state.content;

		if (this.state.filter !== 'all')
			content = update.filterQA(content, this.state.filter);
		content = update.sortQA(content, this.state.sort);

		if (this.props.isWrite)
			return (this.renderAnswers(content))
		return (this.renderQuestions(content));

	},
	renderQuestions: function (content) {
		var elements = [];
		content.forEach(item => {
			item.hasSkip = false;
			item.deleteQuestion = this.delete;
			item.deleteAnswerAfterRespond = this.deleteAnswerAfterRespond;
			elements.push(<common.Question key={common.createReactRootIndex()} {...item}/>);
		});
		return (elements);
	},
	renderAnswers: function (content) {
		var elements = [];
		content.forEach(item => {
			item.deleteAnswer = this.delete;
			elements.push(<common.SingleAnswer answer={item}/>);
		});

		return (elements);
	},
	fetchCourseFilters: function () {
		var courseFilters = update.fetchCourses(this.state.content);
		var filterElems = [];
		courseFilters.forEach(subject => {
			filterElems.push(
				<li style={(this.state.filter === subject) ? {background: '#e1e1e1'} : {}}>
				    <a onClick={this.changeFilter} data = {subject}>{ subject }</a>
				</li>
			)
		});

		return (filterElems);
	},
	render: function () {
		var content = this.renderContent();
		var courses = this.fetchCourseFilters();
		return (
			<div>
				<sidebar className="main-inner-col">
					<nav>
						<ul className="nav show">
				            <label>Courses</label>
				            <li style={(this.state.filter === 'all') ? {background: '#e1e1e1'} : {}}>
				            	<a onClick={this.changeFilter} data = {'all'}>All</a>
				            </li>
				            { courses }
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
			            <h3 className="page-title">{this.props.title}</h3>
			            <label>{this.state.content.length} unanswered questions</label>
			        </section>
			        <div className="listings">
			        	{ content }
			        </div>
		    	</section>
			</div>
		)
	}
});