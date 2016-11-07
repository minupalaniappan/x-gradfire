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
		var toggles, headerText;
		if (this.props.hasFunctions)
			toggles = (<div className="column-12 wrapper-4 center"><div className = "column-12 card-col center toggleTabs">
		                  <li value = "latest" id = "latest" className={(this.state.functionType === 'latest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>latest</li>
		                  <li value = "earliest" id = "earliest" className={(this.state.functionType === 'earliest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>earliest</li>
		              </div></div>);
		component = (<infiniteload.InfiniteList ref="infiniteList"
			key={common.createReactRootIndex()}
			fetchComponentsWithCallback={this.props.fetchComponentsWithCallback}
			type={this.props.type}
			noContentText={this.props.noContentText}
			contentNoneComponent = {this.props.contentNoneComponent} 
			redirectURL={this.props.redirectURL}
		/>);


		return (
			<div>
				<div id = {this.props.id} className={"column-12"}>
					<div>
						{ this.props.prependComponents }
						{ component }
					</div>
				</div>
			</div>
		);
	}
});
