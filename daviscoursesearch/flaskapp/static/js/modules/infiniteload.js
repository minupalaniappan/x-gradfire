import * as common from 'common'
import * as userqa from 'userqa'

export var InfiniteQuestionList = React.createClass({
	getInitialState: function () {
		return ({
			elements: this.buildElements(0, 4),
			isInfiniteLoading: false
		})
	},
	buildElements: function (start, end) {
		var questions = [];
		var data = this.props.content;
		for (var i = start; i < end; i++) {
			var item = data[i];
			item.hasSkip = false;
			item.deleteQuestion = userqa.UserQA.delete;
			item.deleteAnswerAfterRespond = userqa.UserQA.deleteAnswerAfterRespond;
			questions.push(<common.Question key={common.createReactRootIndex()} {...item}/>);
		}

		return (questions);
	},
	handleInfiniteLoad: function () {
		var that = this;
        this.setState({
            isInfiniteLoading: true
        });
        setTimeout(function() {
            var elemLength = that.state.elements.length,
                newElements = that.buildElements(elemLength, elemLength + 4);
            that.setState({
                isInfiniteLoading: false,
                elements: that.state.elements.concat(newElements)
            });
        }, 2500);
	},
	elementInfiniteLoad: function() {
        return <div className="infinite-list-item">
            <img src = {'/static/imgs/load.gif'}/>
        </div>;
    },
    render: function() {
        return <Infinite containerHeight={250}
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