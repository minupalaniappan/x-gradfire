import * as common from 'common'


export var InfiniteList = React.createClass({
    getInitialState: function() {
        console.log(this.buildElements(1));
        return {
            elements: null,
            isInfiniteLoading: false,
            page: 1,
            isAtEnd: false
        }
    },

    buildElements: function(page) {
        var that;
        if (this) {
            that = this;
            this.props.fetchComponentsWithCallback(page, function(elements) {
                that.setState({
                    elements: elements
                })
            }.bind(this));
        }
    },

    handleInfiniteLoad: function() {
        console.log(this.state.page);
        var that = this, localpage;
        if (!this.state.isAtEnd && this.buildElements(this.state.page+1)) {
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