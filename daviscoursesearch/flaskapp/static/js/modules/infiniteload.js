import * as common from 'common'


export var InfiniteList = React.createClass({
    getInitialState: function() {
        var initElements = this.buildElements(1);
        return ({
            elements: initElements,
            isInfiniteLoading: false,
            page: 1,
            isAtEnd: this.getIsAtEnd(initElements)
        });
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
        console.log("HIT");
        if (!this.state.isAtEnd) {
            var that = this;
            this.setState({
                page: this.state.page+1,
                isInfiniteLoading: true
            });
            if (!that.state.isAtEnd) {
                newElements = that.buildElements(that.state.page);
                that.setState({
                    isInfiniteLoading: false,
                    elements: that.state.elements.concat(newElements)
                });
                if (newElements.length) {
                    that.setState({
                        isAtEnd: true
                    });
                }
            }
        }
    },
    elementInfiniteLoad: function() {
        return (<div className="column-12 center padding-1"><button className="infinite-list-item load center column-2 wrapper-2">
            <p>Loading...</p>
        </button></div>);
    },
    render: function() {
        var contentNone;
        if (this.state.isAtEnd)
            contentNone = (<p className={"center column-12 regular"}>No content found!</p>);
        console.log(this.state.isInfiniteLoading);
        return (<Infinite elementHeight={50}
                          infiniteLoadBeginEdgeOffset={200}
                          onInfiniteLoad={this.handleInfiniteLoad}
                          loadingSpinnerDelegate={this.elementInfiniteLoad()}
                          isInfiniteLoading={this.state.isInfiniteLoading}
                          useWindowAsScrollContainer
                         >
            {this.state.elements}
            {contentNone}
        </Infinite>);
    }
});