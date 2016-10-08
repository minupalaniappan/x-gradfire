import * as common from 'common'
import * as update from 'update'

var Course = React.createClass({
	getDefaultProps: function() {
	    return ({
	      unanswered_question_count: '',
	      answer_count:''
	    });
  	},
	render: function () {
		return (
			<div className = "course-cell column-3">
				<p className = "column-2">{this.props.order}.</p>
				<div className = "column-10">
					<p>{this.props.subject}{this.props.number}</p>
					<span>{this.props.title}</span>
				</div>
			</div>
		);
	}
});

export var SavedList = React.createClass({
	render: function () {
		var saved = [];
		var units = 0;
		window.ADDED_COURSES.forEach((entry) => {
			units += entry['units_low'];
			saved.push(<Course {...entry} key={common.createReactRootIndex()} type={'follow'}/>);
		});
		return (
			<div>
				<div>
					{(saved.length) ? (<div>
						saved
					</div>) : (<p className = "disabled">Not following any courses</p>)}
				</div>
			</div>
		);
	}
});

export var CompletedList = React.createClass({
	getInitialState: function () {
		return ({
			type: 'latest'
		})
	},
	changeOrder: function (event) {
		this.setState({
			type: event.target.getAttribute("value")
		})
	},
	render: function () {
		var completed = [];
		var units = 0, index = 1;
		window.completed_courses.forEach((entry) => {
			units += entry['units_low'];
			completed.push(<Course {...entry} key={common.createReactRootIndex()} type={'completed'} order = {index}/>);
			index++;
		});
		if (this.state.type === 'latest')
			completed = completed.reverse();
		return (
			<div>
				<div>
					<div className = "tabs-sort">
	                  <li value = "latest" id = "latest" className={(this.state.type === 'latest' ? 'selected' : null)} onClick={this.changeOrder}>latest</li>
	                  <li value = "earliest" id = "earliest" className={(this.state.type === 'earliest' ? 'selected' : null)} onClick={this.changeOrder}>earliest</li>
	                </div>
					<div className = "course-cell-body wrapper">
						{completed}
					</div>
				</div>
			</div>
		);
	}
});

export var Top50 = React.createClass({

	render: function () {
		var dummy_data = Array(50).fill({subject: 'ECS', number: '30', title: 'Introduction to programming'});
		return (
			<div className = "top-50">
				<p className = "course-header-profile">Trending 50</p>
				<p className = "caption">The 50 hottest classes in your major right now</p>
				<div className = "column-12 question">
					{dummy_data.map(function(obj, index) {
			            return (
			            	<li className = "course-cell column-12" key = {index}>
								<p className = "column-2">{index+1}.</p>
								<div className = "column-10">
									<p>{obj.subject}{obj.number}</p>
									<span>{obj.title}</span>
								</div>
							</li>
			            );
			        })}
				</div>
			</div>
		);
	}
});

export var GenericBlock = React.createClass({
	getDefaultProps: function () {
		return ({
			column_size: 12,
			course_count: 1,
			columns: 1,
			header: null,
			id: null,
			data: null
		});
	},
	render: function () {
		var dummy_data = Array(this.props.course_count).fill({subject: 'ECS', number: '30', title: 'Introduction to programming'});
		var props = this.props;
		return (
			<div id = {this.props.id}>
				<p className = "course-header-profile">{this.props.header}</p>
				<p className = "caption">{this.props.caption}</p>

				<div className={"column-" + this.props.column_size + " question"}>
					{dummy_data.map(function(row, i) {
					  switch (props.card_type) {
					  	case 'ListItem1':
					  		return (
					            <li key={i} className = {"course-cell column-" + props.column_size/props.columns}>
					            	<p className = "column-2">{i+1}.</p>
									<div className = "column-10">
										<p>{row.subject}{row.number}</p>
										<span>{row.title}</span>
									</div>
					            </li>
					        );
					  	case 'ListItem2':
					  	case 'ListItem3':
					  	case 'ListItemFull':
					  	default:
					  		return(<p>Default</p>);
					  		break;
					  }
			        })}
				</div>
			</div>
		);
	}
});

export var ListItem1 = React.createClass({
	render: function () {
		return (
			<li key={i} className = {"course-cell column-" + props.column_size/props.columns}>
            	<p className = "column-2">{i+1}.</p>
				<div className = "column-10">
					<p>{row.subject}{row.number}</p>
					<span>{row.title}</span>
				</div>
			</li>
		)
	}
});
