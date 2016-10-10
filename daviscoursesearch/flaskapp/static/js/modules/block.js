import * as common from 'common'
import * as update from 'update'
import * as infiniteload from 'infiniteload'
import * as cards from 'cards'


export var GenericBlock = React.createClass({
	getDefaultProps: function () {
		return ({
			column_size: 12,
			object_count: null,
			columns: 1,
			header: null,
			id: null,
			data: [],
			hasFunctions: false,
			type: null,
			fetchComponentsWithCallback: null
		});
	},
	getInitialState: function () {
		return ({
			functionType: (this.props.hasFunctions) ? latest : null
		})
	},
	functions: {
		sort: function () {
			this.setState({
				functionType: event.target.getAttribute("value")
			});
		},
		filter: function () {
			return (null);
		}
	},
	render: function () {
		var dataToRender;
		if (!this.props.data.length)
			dataToRender = Array(30).fill({subject: 'ECS', number: '030', title: 'Functional Programming'});
		else
			dataToRender = this.props.data;

		if (this.props.fetchComponentsWithCallback !== null)
			component = (<infiniteload.InfiniteList ref="infiniteList" key={common.createReactRootIndex()} fetchComponentsWithCallback={this.props.fetchComponentsWithCallback} type={this.props.type}/>);
		else {
			component = (
				<cards.Template
					key = {common.createReactRootIndex()}
					column_size={this.props.column_size}
					columns={this.props.columns}
					data={dataToRender}
				/>);
		}
		console.log(component);
		return (
			<div className={"column-" + this.props.column_size}>
				<div id = {this.props.id}>
					<p className = "course-header-profile">{this.props.header}</p>
					<p className = "caption">{this.props.caption}</p>
					{(this.props.hasFunctions) ?
						<div className = "tabs-sort">
		                  <li value = "latest" id = "latest" className={(this.state.functionType === 'latest' ? 'selected' : null)} onClick={this.props.functions.sort}>latest</li>
		                  <li value = "earliest" id = "earliest" className={(this.state.functionType === 'earliest' ? 'selected' : null)} onClick={this.props.functions.sort}>earliest</li>
		                </div>
		                :
		                null
					}
				</div>
				{ component }
			</div>
		);
	}
});
