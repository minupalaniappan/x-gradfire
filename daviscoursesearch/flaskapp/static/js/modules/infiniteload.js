import * as common from 'common'


export var InfiniteList = React.createClass({
    getInitialState: function() {
        return {
            elements: this.buildElements(1),
            isInfiniteLoading: false,
            page: 1,
            isAtEnd: this.getIsAtEnd(this.buildElements(1))
        }
    },
    getIsAtEnd: function (arr) {
        if (arr.length)
            return false;
        return true;
    }, 
    buildElements: function(page) {
        var that = this;
        var elems = [];
        this.props.fetchComponentsWithCallback(page, function(elements) {
          elems = elements;
        });
        return (elems);
    },
    handleInfiniteLoad: function() {
        if (!this.state.isAtEnd) {
            var that = this;
            this.setState({
                isInfiniteLoading: true,
                page: this.state.page+1
            });
            setTimeout(function() {
                that.setState({
                    isInfiniteLoading: false
                });
                if (!that.state.isAtEnd) {
                    newElements = that.buildElements(that.state.page);
                    that.setState({
                        elements: that.state.elements.concat(newElements)
                    });
                    if (newElements.length) {
                        that.setState({
                            isAtEnd: true
                        });
                    }
                }
            }, 2500);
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