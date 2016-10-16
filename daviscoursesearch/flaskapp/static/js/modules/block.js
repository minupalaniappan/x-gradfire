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
			fetchComponentsWithCallback: null,
			filter: function () {
				return (null);
			}
		});
	},
	getInitialState: function () {
		return ({
			functionType: (this.props.hasFunctions) ? 'latest' : null
		})
	},
	sort: function () {

		this.setState({
			functionType: (this.state.functionType === 'latest') ? 'earliest' : 'latest'
		});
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
		return (
			<div className={"column-" + this.props.column_size}>
				<div id = {this.props.id}>
					{(this.props.header) ? <div className="padding-1">
						<h2>{this.props.header}</h2>
						<p className="large">{this.props.caption}</p>
					</div> : ''}
					{(this.props.hasFunctions) ?
						<div className = "column-12 wrapper-2 center">
		                  <li value = "latest" id = "latest" className={(this.state.functionType === 'latest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>latest</li>
		                  <li value = "earliest" id = "earliest" className={(this.state.functionType === 'earliest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>earliest</li>
		                </div>
		                :
		                null
					}
				</div>
				<div>
					{ component }
				</div>
			</div>
		);
	}
});
