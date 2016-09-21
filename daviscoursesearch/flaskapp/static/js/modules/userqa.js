import * as common from 'common'
import * as update from 'update'
import * as infiniteload from 'infiniteload'
import { Questions } from 'api'

export var UserQA = React.createClass({
	getInitialState: function () {
		return ({
			filter: 'all',
			sort: 'recent'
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
	fetchQuestionsWithCallback: function(page, callback) {
		Questions.unansweredByUser(page, (questions) => {
			var components = questions.map((question) => <common.Question key={common.createReactRootIndex()} {...question} hasSkip={false} deleteQuestion={this.delete}/>);
			callback(components)
		})
	},
	renderQuestions: function (content) {
		return (<infiniteload.InfiniteList ref="infiniteList" key={common.createReactRootIndex()} fetchComponentsWithCallback={this.fetchQuestionsWithCallback} type={'question'}/>);
	},
	fetchCourseFilters: function () {
		return [];
		var courseFilters = update.fetchCourses(this.state.content);
		var filterElems = [], select;
		filterElems.push(<option key={common.createReactRootIndex()} value={'all'}>{'All'}</option>);
		courseFilters.forEach(subject => {
			filterElems.push(<option key={common.createReactRootIndex()} value={subject}>{subject}</option>);
		});
		return (filterElems);
	},
	render: function () {
		var content = this.renderQuestions();
		var courses = this.fetchCourseFilters();
		return (
			<div>
				<section className="main-content user-qa-list main-inner-col">
			        <section className="page-header page-header-table">
			            <h3 className="page-title">{this.props.title}</h3>
			            <div className = "page-filter-questions">
			            	<div className = "filter-select-container">
					            <select onChange={this.changeFilter} className = "filter-select" value={this.state.filter}>
					            	{ courses }
					            </select>
				            </div>
				        	<div className = "filter-select-container">
					        	<select onChange={this.changeSort} className = "filter-select" value={this.state.sort}>
					        		<option value = "recent">Recent</option>
					        		<option value = "votes">Votes</option>
					        		<option value = "answers">Answers</option>
					        	</select>
				        	</div>
				        </div>
			        </section>
			        <div className="listings">
			        	{ content }
			        </div>
		    	</section>
			</div>
		)
	}
});