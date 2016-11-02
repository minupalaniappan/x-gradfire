import * as common from 'common'


export var InfiniteList = React.createClass({
    getInitialState: function() {
        return {
            elements: [],
            isInfiniteLoading: false,
            page: 1,
            isAtEnd: false
        }
    },

    buildElements: function(page) {
        if(this.state.isInfiniteLoading) {
            return;
        }
        this.setState({
            isInfiniteLoading: true,
            page: page
        });
        this.props.fetchComponentsWithCallback(page, function(elements) {
            const that = this;
            var endState = {isInfiniteLoading: false}
            if(elements.length == 0) {
                endState['isAtEnd'] = true;
            } else {
                endState['elements'] = that.state.elements.concat(elements)
            }
            this.setState(endState);
        }.bind(this));
        console.log(this.isMounted());
        console.log(this.state.isAtEnd);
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
    componentDidMount: function () {
        this.buildElements(1);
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