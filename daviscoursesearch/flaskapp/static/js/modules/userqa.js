import * as common from 'common'

export var LiElement = React.createClass({
	getInitialState: function () {
		return ({
			type: this.props.currentstate
		})
	},
	render: function () {
		var active = {
			background: 'gray'
		}
		return (
			<li style={(this.state.type === this.props.value) ? active : {}} value = { this.props.value } onClick = {() => this.props.change(this.props.value)}>
                <a value = { this.props.value }>{ this.props.name }</a>
            </li>
		)
	}
});

export var TypeFilter = React.createClass({
	getInitialState: function () {
		return ({
			type: 'all'
		});
	},
	change: function(event){
	   this.setState({
	   		type: event.target.getAttribute('value')
	   });
	},
	render: function () {
		var active = {
			background: 'gray'
		}
		var all = {
			currentstate: this.state.type,
			value: 'all',
			change: this.change,
			name: 'All'
		}
		var myquestions = {
			currentstate: this.state.type,
			value: 'myquestions',
			change: this.change,
			name: 'My questions'
		}
		var savedquestions = {
			currentstate: this.state.type,
			value: 'savedquestions',
			change: this.change,
			name: 'Saved Questions'
		}
		var myanswers = {
			currentstate: this.state.type,
			value: 'myanswers',
			change: this.change,
			name: 'My Answers'
		}
		var allelem = (<LiElement {...all}/>);
		var questionelem = (<LiElement {...myquestions}/>);
		var savedelem = (<LiElement {...savedquestions}/>);
		var answerelem = (<LiElement {...myanswers}/>);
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
	getInitialState: function () {
		return ({
			type: 'recent'
		});
	},
	change: function(event){
	   this.setState({
	   		type: event.target.getAttribute('value')
	   });
	},
	render: function () {
		var active = {
			background: 'gray'
		}
		var recent = {
			currentstate: this.state.type,
			value: 'recent',
			change: this.change,
			name: 'Most recent'
		}
		var voted = {
			currentstate: this.state.type,
			value: 'voted',
			change: this.change,
			name: 'Most voted'
		}
		var answered = {
			currentstate: this.state.type,
			value: 'answers',
			change: this.change,
			name: 'Most answers'
		}
		var recentelem = (<LiElement {...recent}/>);
		var votedelem = (<LiElement {...voted}/>);
		var answeredelem = (<LiElement {...answered}/>);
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
	getInitialState: function () {
		return ({
			type: 'all'
		});
	},
	change: function(event){
	   this.setState({
	   		type: event.target.getAttribute('value')
	   })
	},
	fetchAllSubjects: function (style) {
		var subjectelements = [];
		var subjects = _.uniq(_.pluck(window.contributions, 'subject'));
		subjects = subjects.filter(function (val) {
			return (val !== undefined);
		});

		subjects.forEach(function (subject) {
			subjectelements.push(
				<li style={(this.state.type === subject) ? style : {}} value = "answers" onClick = {this.change}>
	                <a value = "answers"></a>
	            </li>
			);
		});
		return (subjects);

	},
	render: function () {
		var active = {
			background: 'gray'
		}
		this.fetchAllSubjects(active);
		return (
			<nav>
				<ul className="nav courses">
	                <label>Courses</label>
	                <li style={(this.state.type === 'all') ? active : {}} value = "all" onClick = {this.change}>
		                <a value = "all">All Courses</a>
		            </li>
	                <li>
	                    <a>DES 115</a>
	                </li>
	                <li>
	                    <a>DES 49</a>
	                </li>
	            </ul>
			</nav>
		)
	}
})

/*export var Filters = React.createClass({
	fetchSubjects: function () {

	},
	render: function () {
		return (
			<sidebar class="main-inner-col">
		        <nav>
		            <ul class="nav sort-by">
		                <label>Sort by</label>
		                <li class="active">
		                    <a>Most Recent</a>
		                </li>
		                <li>
		                    <a>Most Voted</a>
		                </li>
		                <li>
		                    <a>Most Answers</a>
		                </li>
		            </ul>
		            <ul class="nav courses">
		                <label>Courses</label>
		                <li class="active">
		                    <a>All Courses</a>
		                </li>
		                <li>
		                    <a>DES 115</a>
		                </li>
		                <li>
		                    <a>DES 49</a>
		                </li>
		            </ul>
		        </nav>
		    </sidebar>

		)
	}
});*/

export function _init() {
	ReactDOM.render(<ClassFilter />, document.getElementsByClassName("main-inner-col")[0]);

}