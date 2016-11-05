import * as common from 'common'


export var InfiniteList = React.createClass({
    getDefaultProps: function () {
        return ({
            redirectURL: null
        })
    },
    getInitialState: function() {
        return {
            elements: [],
            isInfiniteLoading: true,
            page: 0,
            isAtEnd: false
        }
    },

    buildElements: function(page) {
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
                that.buildElements(that.state.page + 1);
            }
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
    componentDidMount: function() {
        this.handleInfiniteLoad();
    },
    elementInfiniteLoad: function() {
        return (<div className="column-12 center padding-1"><button className="infinite-list-item load center column-2 wrapper-2">
            <p>Loading...</p>
        </button></div>);
    },
    render: function() {
        var contentNone;
        if(this.state.elements.length == 0 && this.state.isAtEnd)
            contentNone = (<p className={"center column-12 regular"}><a href = {this.props.redirectURL}>Be the first to contribute!</a></p>);
        return (<div>
                    {this.state.elements}
                    {contentNone}
                </div>);
    }
});