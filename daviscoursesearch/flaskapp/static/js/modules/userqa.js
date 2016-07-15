import * as common from 'common'

export var TypeFilter = React.createClass({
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
	render: function () {
		var active = {
			background: 'gray'
		}
		return (
			<nav>
				<ul className="nav show">
		            <label>Show</label>
		            <li style={(this.state.type === 'all') ? active : {}} value = "all" onClick = {this.change}>
		                <a value = "all">All</a>
		            </li>
		            <li style={(this.state.type === 'questions') ? active : {}} value = "questions" onClick = {this.change}>
		                <a value = "questions">My Questions</a>
		            </li>
		            <li style={(this.state.type === 'savedquestions') ? active : {}} value = "savedquestions" onClick = {this.change}>
		                <a value = "savedquestions">Saved Questions</a>
		            </li>
		            <li style={(this.state.type === 'answers') ? active : {}} value = "answers" onClick = {this.change}>
		                <a value = "answers">My Answers</a>
		            </li>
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
	   })
	},
	render: function () {
		var active = {
			background: 'gray'
		}
		return (
			<nav>
				<ul className="nav sort-by">
		            <label>Sort by</label>
		            <li style={(this.state.type === 'recent') ? active : {}} value = "recent" onClick = {this.change}>
		                <a value = "recent">Most recent</a>
		            </li>
		            <li style={(this.state.type === 'voted') ? active : {}} value = "voted" onClick = {this.change}>
		                <a value = "voted">Most voted</a>
		            </li>
		            <li style={(this.state.type === 'answers') ? active : {}} value = "answers" onClick = {this.change}>
		                <a value = "answers">Most answers</a>
		            </li>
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
	fetchAllSubjects: function () {
		var subjects = _.uniq(_.pluck(window.contributions, 'subject'));
		subjects = subjects.filter(function (val) {
			return (val !== undefined);
		});
		return (subjects);
	},
	render: function () {
		this.fetchAllSubjects();
		var active = {
			background: 'gray'
		}
		return (
			<nav>
				<ul className="nav courses">
	                <label>Courses</label>
	                <li className="active">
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