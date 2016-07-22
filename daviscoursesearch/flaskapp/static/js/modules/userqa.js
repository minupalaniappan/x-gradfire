import * as common from 'common'

export var LiElement = React.createClass({
	getInitialState: function () {
		return ({
			isShown: this.determineIsShown(),
		})
	},
	determineIsShown: function () {
		switch (this.props.type) {
			case 'sort':
				return (this.props.ofStateSort === this.props.value)
			case 'filter':
				return (this.props.ofStateFilter === this.props.value)
			default:
				return;
				break;
		}
	},
	change: function () {
		this.props.change(this.props);
	},
	render: function () {
		var active = {
			background: '#e1e1e1'
		}

		return (
			<li style={(this.state.isShown) ? active : {}} value = { this.props.value } onClick = {this.change}>
                <a value = { this.props.value }>{ this.props.name }</a>
            </li>
		)
	}
});

export var SideBar = React.createClass({
	getInitialState: function () {
		return ({
			filter: this.props.filter,
			sort: this.props.sort,
			filters: null,
			sorts: null
		})
	},
	returnFilters: function () {
		var filters = ({
			all: 'All',
			myquestions: 'My Questions',
			savedquestions: 'Saved Questions',
			myanswers: 'My Answers'
		});
		filters = this.fetchAllSubjects(filters);

		return (filters);
	},
	fetchAllSubjects: function (obj) {
		var subjects = _.uniq(_.pluck(window.contributions, 'subject'));
		subjects = subjects.filter(function (val) {
			return (val !== undefined);
		});

		subjects.forEach(function (subject) {
			obj.subject = subject;
		});

		return (obj);
	},
	returnSorts: function () {
		var sorts = ({
			recent: 'Most recent',
			vote: 'Most upvotes',
			answers: 'Most answers',
		});

		return (sorts);
	},
	change: function (element) {
		var type = element.type;
		var value = element.value;
		switch (type) {
			case 'filter':
				this.setState({
					filter: value
				}, function () {
					this.rerenderSideBar();
				});
				break;
			case 'sort':
				this.setState({
					sort: value
				}, function () {
					this.rerenderSideBar();
				});
				break;
			default:
				break;
		}
	},
	rerenderSideBar: function () {
		var filterReactElements = this.renderFilterReactElements();
		var sortReactElements = this.renderSortReactElements();

		this.setState({
			filters: null,
			sorts: null
		}, function () {
			this.setState({
				filters: filterReactElements,
				sorts: sortReactElements
			});
		});
	},
	buildSideBarElementsInReact: function (value, name, type) {
		var props = {
			value: value,
			name: name,
			change: this.change,
			ofStateFilter: this.state.filter,
			ofStateSort: this.state.sort,
			type: type
		}
		var elem = (<LiElement {...props}/>);
		return (elem);
	},
	renderFilterReactElements: function () {
		var filters = this.returnFilters();
		var filtersInReact = [];
		for (filter in filters)
			filtersInReact.push(this.buildSideBarElementsInReact(filter, filters[filter], 'filter'));

		return (filtersInReact);
	},
	renderSortReactElements: function () {
		var sorts = this.returnSorts();
		var sortsInReact = [];
		for (sort in sorts)
			sortsInReact.push(this.buildSideBarElementsInReact(sort, sorts[sort], 'sort'));
		return (sortsInReact);
	},
	componentWillMount: function () {
		var filterReactElements = this.renderFilterReactElements();
		var sortReactElements = this.renderSortReactElements();
		this.setState({
			filters: filterReactElements,
			sorts: sortReactElements
		});
	},
	render: function () {
		return (
			<sidebar className="main-inner-col">
				<nav>
					<ul className="nav show">
			            <label>Show</label>
			            { this.state.filters }
			        </ul>
			        <ul className="nav courses">
		                <label>Courses</label>
		            </ul>
		        </nav>
		        <nav>
					<ul className="nav sort-by">
			            <label>Sort by</label>
			            { this.state.sorts }
			        </ul>
		        </nav>
		    </sidebar>
		)
	}
});

export var ContentList = React.createClass({
	getInitialState: function () {
		return ({
			content: null
		})
	},
 	renderAllContent: function (data) {
		var elems = [];
		data.forEach(function (module) {
			var props;
			var id = module['type']+module['id'];
			switch(module['type']) {
				case 'question':
					props = {
						subject: module['subject'],
				        number: module['number'],
				        votes: module['votes'],
				        timestamp: module['timestamp'],
				        userAnswered: module['user_answered'],
				        hasSkip: true,
				        id: module['id'],
				        answers: 0,
				        userid: module['user_id'],
				        question: module['question'],
				        type: module['type'],
				        url: module['url']
					}
					elems.push(<common.Question ref = {id} {...props}/>);
					break;
				case 'answer':
					props = {
						answer: module['answer'],
				        question: 'This is dummy data for the question',
				        subject: 'XXX',
				        number: 'YYY',
				        timestamp: 'ZZZ',
				        votes: module['votes'],
				        contributor: module['answerer'],
				        role: module['role'],
				        commenttimestamp: module['timestamp'],
				        cid: module['id'],
				        hasVoted: module['user_voted'],
				        type: module['type'],
				        userid: module['user_id'],
				        url: module['url']
					}
					elems.push(<common.SingleAnswer ref = {id} {...props}/>);
					break;
				default:
					break;
			}
		});
		elems = this.filterBy(elems, this.props.filter);
		elems = this.sortBy(elems, this.props.sort);
		return (elems);
	},
	componentWillMount: function () {
	    var contentelems = this.renderAllContent(window.contributions);
	    this.setState({
	      content: contentelems
	    });
	},
	filterBy: function (elems, method) {
		switch (method) {
			case 'all':
			case 'myquestions':
			case 'savedquestions':
			case 'myanswers':
			default:
				break;
		}

		return (elems);
	},
	sortBy: function (elems, method) {
		switch (method) {
			case 'recent':
			case 'voted':
			case 'answers':
			default:
				break;
		}

		return (elems);
	},
	render: function () {
		return (
			<ul className="questions-list answers-list">
            	{ this.state.content }
            </ul>
		)
	}
});

export var Body = React.createClass({
	getInitialState: function () {
		return ({
			filter: 'all',
			sort: 'recent',
			sidebar: null,
			contentlist: null
		});
	},
	componentWillMount: function () {
		var props = {
			filter: 'all',
			sort: 'recent'
		}

		var sidebar = (<SideBar {...props} />);
		var contentlist = (<ContentList {...props} />);

		this.setState({
			sidebar: sidebar,
			contentlist: contentlist
		})
	},
	rebuildContent: function () {
		var currentState = this.state;
		var newSort = currentState.sidebar.state.sort;
		var newFilter = currentState.sidebar.state.filter;

		var props = {
			filter: newFilter,
			sort: newSort
		}

		var contentlist = (<ContentList {...props} />);

		this.setState({
			contentlist: contentlist
		})
	},
	render: function () {
		return (
			<div>
				{ this.state.sidebar }
				<section className="main-content user-qa-list main-inner-col">
			        <section className="page-header">
			            <h3 className="page-title">My Questions &amp; Answers</h3>
			        </section>
			        <div className="listings">
			        	{ this.state.contentlist }
			        </div>
		    	</section>
			</div>
		)
	}
});

export function _init() {
	ReactDOM.render(<Body />, document.getElementsByClassName("main-inner clearfix")[0]);
}