import * as common from 'common'
import * as infiniteload from 'infiniteload'
import { Questions } from 'api'

export var PaginatedQuestions = React.createClass({
	propTypes: {
		questionApiFunc: React.PropTypes.func // questionApiFunc will receive parameters:
											  // (1) page number (int)
											  // (2) sort type (one of 'recent', 'votes', 'answers')
											  // (3) callback accepting the API response as an array of questions
											  // See fetchQuestionsWithCallback for the calling code
	},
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
		this.props.questionApiFunc(page, this.state.sort, (questions) => {
			var components = questions.map((question) => <common.Question key={common.createReactRootIndex()} {...question} hasSkip={false} deleteQuestion={this.delete}/>);
			callback(components)
		})
	},
	renderQuestions: function () {
		return (<infiniteload.InfiniteList ref="infiniteList" key={common.createReactRootIndex()} fetchComponentsWithCallback={this.fetchQuestionsWithCallback} type={'question'}/>);
	},
	render: function () {
		var questions = this.renderQuestions();
		return (
			<div>
				<section className="main-content user-qa-list main-inner-col">
				        <section className="page-header page-header-table">
				            <h3 className="page-title">{this.props.title}</h3>
				            <div className = "page-filter-questions">
					        	<div className = "filter-select-container">
					        		<div className = "tabs-sort">
						              <li value = "recent" id = "recent" className={(this.state.sort === 'recent' ? 'selected' : null)} onClick={this.changeSort}>recent</li>
						              <li value = "votes" id = "votes" className={(this.state.sort === 'votes' ? 'selected' : null)} onClick={this.changeSort}>votes</li>
						              <li value = "answers" id = "answers" className={(this.state.sort === 'answers' ? 'selected' : null)} onClick={this.changeSort}>answers</li>
						            </div>
					        	</div>
					        </div>
				        </section>
				        <div className="listings">
				        	{ questions }
				        </div>
		    	</section>
			</div>
		)
	}
});