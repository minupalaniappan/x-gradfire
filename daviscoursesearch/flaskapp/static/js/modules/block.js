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
			hasData: false,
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
		var toggles, headerText;
		if (this.props.hasFunctions)
			toggles = (<div className="column-12 wrapper-4 center"><div className = "column-12 card-col center toggleTabs">
		                  <li value = "latest" id = "latest" className={(this.state.functionType === 'latest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>latest</li>
		                  <li value = "earliest" id = "earliest" className={(this.state.functionType === 'earliest') ? 'clickHover selected column-6' : 'clickHover column-6'} onClick={this.sort}>earliest</li>
		              </div></div>);
		if (this.props.header)
			headerText = (<div className = "column-12"><h2>{this.props.header}</h2><p className="large padding-1">{this.props.caption}</p></div>);

		if (this.props.hasData)
			component = (<p className={"center column-12 regular"}>No content found!</p>);
		else if (this.props.fetchComponentsWithCallback !== null)
			component = (<infiniteload.InfiniteList ref="infiniteList" key={common.createReactRootIndex()} fetchComponentsWithCallback={this.props.fetchComponentsWithCallback} type={this.props.type}/>);


		return (
			<div className={"column-" + this.props.column_size}>
				<div id = {this.props.id} className={(!this.props.header) ? "column-12" : "column-12 card-col"}>
					{(this.props.header) ? <div>
						{headerText}
						{toggles}
					</div> : null}
					<div>
						{ component }
					</div>
				</div>
			</div>
		);
	}
});
