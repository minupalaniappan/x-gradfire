import * as common from 'common'

export var LiElement = React.createClass({
	getInitialState: function () {
		return ({
			isShown: this.props.isShown
		})
	},
	render: function () {
		var active = {
			background: '#e1e1e1'
		}

		return (
			<li style={(this.state.isShown) ? active : {}} value = { this.props.value } onClick = {() => this.props.change(this.props.value)}>
                <a value = { this.props.value }>{ this.props.name }</a>
            </li>
		)
	}
});

export var TypeFilter = React.createClass({
	change: function(event){
	   for (key in this.refs) {
	   		if (key === event) {
	   			this.refs[key].setState({
			   		isShown: true
			   	});
	   		} else {
	   			this.refs[key].setState({
	   				isShown: false
	   			})
	   		}
	   }
	   this.props.alterlist(event);
	},
	render: function () {
		var all = {
			isShown: true,
			value: 'all',
			change: this.change,
			name: 'All'
		}
		var myquestions = {
			isShown: false,
			value: 'myquestions',
			change: this.change,
			name: 'My questions'
		}
		var savedquestions = {
			isShown: false,
			value: 'savedquestions',
			change: this.change,
			name: 'Saved Questions'
		}
		var myanswers = {
			isShown: false,
			value: 'myanswers',
			change: this.change,
			name: 'My Answers'
		}
		var allelem = (<LiElement ref = {'all'} {...all}/>);
		var questionelem = (<LiElement ref = {'myquestions'} {...myquestions}/>);
		var savedelem = (<LiElement ref = {'savedquestions'} {...savedquestions}/>);
		var answerelem = (<LiElement ref = {'myanswers'} {...myanswers}/>);
		return (
			<nav>
				<ul className="nav show">
		            <label>Show</label>
		            { allelem }
		            { questionelem }
		            { savedelem }
		            { answerelem }
		        </ul>
	        </nav>
	    )
	}
});

export var Sort = React.createClass({
	change: function(event){
	   for (key in this.refs) {
	   		if (key === event) {
	   			this.refs[key].setState({
			   		isShown: true
			   	});
	   		} else {
	   			this.refs[key].setState({
	   				isShown: false
	   			})
	   		}
	   }
	   this.props.sortlist(event);
	},
	render: function () {
		var recent = {
			isShown: true,
			value: 'recent',
			change: this.change,
			name: 'Most recent'
		}
		var voted = {
			isShown: false,
			value: 'voted',
			change: this.change,
			name: 'Most voted'
		}
		var answered = {
			isShown: false,
			value: 'answers',
			change: this.change,
			name: 'Most answers'
		}
		var recentelem = (<LiElement ref = {'recent'} {...recent}/>);
		var votedelem = (<LiElement ref = {'voted'} {...voted}/>);
		var answeredelem = (<LiElement ref = {'answers'} {...answered}/>);
		return (
			<nav>
				<ul className="nav sort-by">
		            <label>Sort by</label>
		            { recentelem }
		            { votedelem }
		            { answeredelem }
		        </ul>
	        </nav>
	    )
	}
});

export var ClassFilter = React.createClass({
	change: function(event){
	   for (key in this.refs) {
	   		if (key === event) {
	   			this.refs[key].setState({
			   		isShown: true
			   	});
	   		} else {
	   			this.refs[key].setState({
	   				isShown: false
	   			})
	   		}
	   }
	   this.props.classfilter(event);
	},
	fetchAllSubjects: function () {
		var subjectelements = [];
		var subjects = _.uniq(_.pluck(window.contributions, 'subject'));
		subjects = subjects.filter(function (val) {
			return (val !== undefined);
		});
		current = this;
		subjects.forEach(function (subject) {
			var subjectprops = {
				isShown: false,
				value: subject,
				change: current.change,
				name: subject
			}
			subjectelements.push(<LiElement ref = {subject} {...subjectprops} />);
		});
		return (subjectelements);

	},
	render: function () {
		var subjectelems = this.fetchAllSubjects();
		return (
			<nav>
				<ul className="nav courses">
	                <label>Courses</label>
		            { subjectelems }
	            </ul>
			</nav>
		)
	}
});

export var FilterBody = React.createClass({
	render: function () {
		var typefilter = (<TypeFilter alterlist={this.props.changeList} />);
		var sort = (<Sort sortlist={this.props.sortlist}/>);
		var classfilter = (<ClassFilter classfilter={this.props.classfilter}/>);
		return (
			<sidebar className="main-inner-col">
				{ typefilter }
				{ sort }
				{ classfilter }
    		</sidebar>
		)
	}
});

export var ContentList = React.createClass({
	loadAllContent: function () {
		var elems = [];
		var content = window.contributions;
		content.forEach(function (module) {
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
				        type: module['type']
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
				        userid: module['user_id']
					}
					elems.push(<common.SingleAnswer ref = {id} {...props}/>);
					break;
				default:
					break;
			}
		});
		return (elems);
	},
	render: function () {
		var elems = this.loadAllContent();
		return (
			<ul className="questions-list answers-list">
            	{ elems }
            </ul>
		)
	}
});

export var Body = React.createClass({
	clearAll: function () {
		var elems = this.refs.contentlist.refs;
		for (elem in elems) {
			elems[elem].setState({
				isShown: true
			});
		}
	},
	filterListBasedOnType: function (type) {
		var elems = this.refs.contentlist.refs;
		switch(type) {
			case 'all':
				this.clearAll();
				break;
			case 'myquestions':
				this.clearAll();
				for (elem in elems) {
					var currentelem = elems[elem].props;
					if (currentelem['type'] !== 'question' || currentelem['userid'] !== window.USER_META['id'])
					{
						elems[elem].setState({
							isShown: false
						});
					}
				}
				break;
			case 'savedquestions':
				break;
			case 'myanswers':
				this.clearAll();
				for (elem in elems) {
					var currentelem = elems[elem].props;
					if (currentelem['type'] !== 'answer' || currentelem['userid'] !== window.USER_META['id'])
					{
						elems[elem].setState({
							isShown: false
						});
					}
				}
				break;
			default:
				break;
		}
	},
	sortListBasedOnMetric: function (metric) {
		console.log(metric);
	},
	filterBySubject: function (subject) {
		console.log(subject);
	},
	render: function () {
		var functionprops = {
			changeList: this.filterListBasedOnType,
			sortlist: this.sortListBasedOnMetric,
			classfilter: this.filterBySubject
		}
		var filterbody = (<FilterBody {...functionprops}/>);
		var contentlist = (<ContentList ref={'contentlist'}/>);
		return (
			<div>
				{ filterbody }
				<section className="main-content user-qa-list main-inner-col">
			        <section className="page-header">
			            <h3 className="page-title">My Questions &amp; Answers</h3>
			        </section>
			        <div className="listings">
			        	{ contentlist }
			        </div>
		    	</section>
			</div>
		)
	}
});

export function _init() {
	ReactDOM.render(<Body />, document.getElementsByClassName("main-inner clearfix")[0]);
}