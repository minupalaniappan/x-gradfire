import * as common from 'common'
import * as update from 'update'
import * as infiniteload from 'infiniteload'
import * as cards from 'cards'

export var GenericBlock = React.createClass({
	propTypes: {
		redirectURL: React.PropTypes.string,
		noContentText: React.PropTypes.string,
		prependComponents: React.PropTypes.array
	},
	getDefaultProps: function () {
		return ({
			column_size: 12,
			object_count: null,
			columns: 1,
			header: null,
			id: null,
			data: [],
			hasData: false,
			hasFunctions: false,
			type: null,
			fetchComponentsWithCallback: null,
			redirectURL: null,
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
		component = (<infiniteload.InfiniteList ref="infiniteList"
			key={common.createReactRootIndex()}
			fetchComponentsWithCallback={this.props.fetchComponentsWithCallback}
			type={this.props.type}
			noContentText={this.props.noContentText}
			redirectURL={this.props.redirectURL}
		/>);


		return (
			<div>
				<div id = {this.props.id} className={"column-12"}>
					<div>
						{ component }
					</div>
				</div>
			</div>
		);
	}
});
