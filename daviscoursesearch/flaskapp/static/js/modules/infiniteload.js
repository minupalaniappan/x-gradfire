import * as common from 'common'

export var InfiniteList = React.createClass({
    getInitialState: function() {
        return {
            elements: this.buildElements(1),
            isInfiniteLoading: false,
            page: 1
        }
    },

    buildElements: function(page) {
        var stack = [];
        this.props.fetchComponentsWithCallback(page, function(elements) {
            elements.forEach((elem, index) => {
                stack.push(elem);
            })
        }.bind(this));
        return stack;
    },

    handleInfiniteLoad: function() {
        var that = this, localpage;
        this.setState({
            isInfiniteLoading: true,
            page: ++this.state.page
        });
        localpage = this.state.page;
        setTimeout(function() {
            var elemLength = that.state.elements.length,
                newElements = that.buildElements(localpage);
            that.setState({
                isInfiniteLoading: false,
                elements: that.state.elements.concat(newElements)
            });
        }, 2500);
    },

    elementInfiniteLoad: function() {
        return <div className="infinite-list-item">
            Loading...
        </div>;
    },

    render: function() {
        return <Infinite elementHeight={100}
                         //containerHeight={400}
                         infiniteLoadBeginEdgeOffset={200}
                         onInfiniteLoad={this.handleInfiniteLoad}
                         loadingSpinnerDelegate={this.elementInfiniteLoad()}
                         isInfiniteLoading={this.state.isInfiniteLoading}
                         useWindowAsScrollContainer
                         >
            {this.state.elements}
        </Infinite>;
    }
});