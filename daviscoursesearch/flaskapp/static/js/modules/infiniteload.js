import * as common from 'common'


export var InfiniteList = React.createClass({
    getInitialState: function() {
        return {
            elements: [],
            isInfiniteLoading: true,
            page: 0,
            isAtEnd: false
        }
    },

    buildElements: function(page) {
        console.trace();
        this.setState({
            isInfiniteLoading: true,
            page: page
        });
        const that = this;
        this.props.fetchComponentsWithCallback(page, function(elements) {
            var endState = {isInfiniteLoading: false}
            if(elements.length == 0) {
                endState['isAtEnd'] = true;
            } else {
                endState['elements'] = that.state.elements.concat(elements)
            }
            console.trace();
            console.log(elements)
            that.setState(endState);
        });
    },

    handleInfiniteLoad: function() {
        var that = this;
        if (!this.state.isAtEnd) {
            this.buildElements(this.state.page + 1);
        } else {
            this.setState({
                isInfiniteLoading: false,
                isAtEnd: true
            });
        }

    },
    elementInfiniteLoad: function() {
        return (<div className="column-12 center padding-1"><button className="infinite-list-item load center column-2 wrapper-2">
            <p>Loading...</p>
        </button></div>);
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