import * as common from 'common'
import * as update from 'update'
import * as infiniteload from 'infiniteload'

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
	    	common.delQuestion(id);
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
			filter: event.target.value
		});
	},
	changeSort: function (event) {
		this.setState({
			sort: event.target.value
		});
	},
 	renderContent: function () {
		var content = this.state.content;

		if (this.state.filter !== 'all')
			content = update.filterQA(content, this.state.filter);
		content = update.sortQA(content, this.state.sort);

		return (this.renderQuestions(content));

	},
	renderQuestions: function (content) {
		return (<infiniteload.InfiniteList key={common.createReactRootIndex()} content={content} type={'question'}/>);
	},
	renderAnswers: function (content) {
		return (<infiniteload.InfiniteList key={common.createReactRootIndex()} content={content} type={'answer'}/>);
	},
	fetchCourseFilters: function () {
		var courseFilters = update.fetchCourses(this.state.content);
		var filterElems = [];
		filterElems.push(
			<option key={common.createReactRootIndex()}value={'all'}>{'All'}</option>
		)
		courseFilters.forEach(subject => {
			filterElems.push(
				<option key={common.createReactRootIndex()} value={subject}>{subject}</option>
			)
		});

		return (filterElems);
	},
	render: function () {
		var content = this.renderContent();
		var courses = this.fetchCourseFilters();
		return (
			<div>
				<section className="main-content user-qa-list main-inner-col">
			        <section className="page-header">
			            <h3 className="page-title">{this.props.title}</h3>
			            <label className="page-unanswered">{this.state.content.length} unanswered questions</label>
			            <nav>
				            <select onChange={this.changeFilter}>
				            	{ courses }
				            </select>
				        </nav>
				        <nav>
				        	<select onChange={this.changeSort}>
				        		<option value = "recent">Recent</option>
				        		<option value = "votes">Votes</option>
				        		<option value = "answers">Answers</option>
				        	</select>
				        </nav>
			        </section>
			        <div className="listings">
			        	{ content }
			        </div>
		    	</section>
			</div>
		)
	}
});