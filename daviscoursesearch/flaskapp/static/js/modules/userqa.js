import * as common from 'common'

export var LiElement = React.createClass({
	change: function () {
		this.props.change(this.props);
	},
	render: function () {
		var active = {
			background: '#e1e1e1'
		}

		return (
			<li style={(this.props.isShown) ? active : {}} value = { this.props.value } onClick = {this.change}>
                <a value = { this.props.value }>{ this.props.name }</a>
            </li>
		)
	}
});

export var SideBar = React.createClass({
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
	determineSelection: function (type, value) {
		var filter = this.props.filter;
		var sort = this.props.sort;

		switch (type) {
			case 'filter':
				return (filter === value);
				break;
			case 'sort':
				return (sort === value);
				break;
		}

	},
	buildSideBarElementsInReact: function (value, name, type) {
		var props = {
			value: value,
			name: name,
			change: this.props.change,
			isShown: this.determineSelection(type, value),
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
		for (sort in sorts) {
			sortsInReact.push(this.buildSideBarElementsInReact(sort, sorts[sort], 'sort'));
		}
		return (sortsInReact);
	},
	render: function () {
		var filters = this.renderFilterReactElements();
		var sorts = this.renderSortReactElements();
		return (
			<sidebar className="main-inner-col">
				<nav>
					<ul className="nav show">
			            <label>Show</label>
			            { filters }
			        </ul>
			        <ul className="nav courses">
		                <label>Courses</label>
		            </ul>
		        </nav>
		        <nav>
					<ul className="nav sort-by">
			            <label>Sort by</label>
			            { sorts }
			        </ul>
		        </nav>
		    </sidebar>
		)
	}
});

export var ContentList = React.createClass({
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
				        count: null,
				        userid: module['user_id'],
				        question: module['question'],
				        type: module['type'],
				        url: module['url']
					}
					elems.push(<common.Question {...props}/>);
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
				        url: module['url'],
				        count: null
					}
					elems.push(<common.SingleAnswer {...props}/>);
					break;
				default:
					break;
			}
		});
		elems = this.filterBy(elems, this.props.filter);
		elems = this.sortBy(elems, this.props.sort);
		return (elems);
	},
	fetchElements: function () {
	    var contentelems = this.renderAllContent(window.contributions);
	    return (contentelems);
	},
	filterBy: function (elems, method) {
		switch (method) {
			case 'all':
				break;
			case 'myquestions':
				elems = elems.filter (elem => window.USER_META['id'] === elem.props.userid && elem.props.type === 'question');
				console.log(elems);
				break;
			case 'savedquestions':
				elems = elems.filter (elem => elem.props.type === 'question');
				break;
			case 'myanswers':
				elems = elems.filter (elem => window.USER_META['id'] === elem.props.userid && elem.props.type === 'answer');
				break;
			default:
				elems = elems.filter (elem => elem.props.subject === method);
				break;
		}

		return (elems);
	},
	sortBy: function (elems, method) {
		switch (method) {
			case 'recent':
				break;
			case 'voted':
				elems = elems.sort((a, b) => b.props.votes - a.props.votes);
				break;
			case 'answers':
				elems = elems.sort((a, b) => b.props.answers - a.props.votes);
				break;
			default:
				break;
		}

		return (elems);
	},
	render: function () {
		var contentelems = this.fetchElements();
		return (
			<ul className="questions-list answers-list">
            	{ contentelems }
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
			contentlist: null,
		});
	},
	componentWillMount: function () {
		var props = {
			filter: 'all',
			sort: 'recent',
			change: this.onChange
		}

		var sidebar = (<SideBar {...props} />);
		var contentlist = (<ContentList {...props} />);

		this.setState({
			sidebar: sidebar,
			contentlist: contentlist
		});
	},
	onChange: function (props) {
		var newFilter = this.state.filter;
		var newSort = this.state.sort;
		var typeChanged = null;
		switch (props.type) {
			case 'filter':
				newFilter = props.value;
				break;
			case 'sort':
				newSort = props.value;
				break;
			default:
				break;
		}


		var elemprops = {
			filter: newFilter,
			sort: newSort,
			change: this.onChange
		}

		var sidebar = (<SideBar {...elemprops} />);
		var contentlist = (<ContentList {...elemprops} />);

		var props = {
			filter: newFilter,
			sort: newSort,
			sidebar: sidebar,
			contentlist: contentlist
		}

		this.setState(props);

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