import * as common from 'common'
import * as userqa from 'userqa'

export var InfiniteList = React.createClass({
	getInitialState: function () {
		return ({
			elements: [],
			isInfiniteLoading: false,
			page: 1,
            isAtEnd: false
		})
	},
	handleInfiniteLoad: function () {
        if(this.state.isAtEnd) return;
		this.props.fetchComponentsWithCallback(this.state.page++, function(elements) {
            if(elements.length == 0) {
                this.state.isAtEnd = true;
            }
            this.setState({
                elements: this.state.elements.concat(elements)
            });
        }.bind(this))
	},
	elementInfiniteLoad: function() {
        return <div style = {{textAlign: 'center'}}>
            <img src = {'/static/imgs/load.gif'} width = "30" height = "30"/>
        </div>;
    },
    render: function() {
        return <Infinite
                         ref="infinite"
                         containerHeight={250}
        				 elementHeight = {100}
                         infiniteLoadBeginEdgeOffset={200}
                         onInfiniteLoad={this.handleInfiniteLoad}
                         loadingSpinnerDelegate={this.elementInfiniteLoad()}
                         isInfiniteLoading={this.state.isInfiniteLoading}
                         useWindowAsScrollContainer>
            {this.state.elements}
        </Infinite>;
    }
});