import * as common from 'common'
import * as update from 'update'
import * as infiniteload from 'infiniteload'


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
		if (this.state.functionType)
			this.setState({
				data: this.state.data.reverse()
			})
		var component;
		if (this.props.fetchComponentsWithCallback)
			component = (<infiniteload.InfiniteList ref="infiniteList" key={common.createReactRootIndex()} fetchComponentsWithCallback={this.props.fetchComponentsWithCallback} type={this.props.type}/>);
		return (
			<div>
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
