import * as common from 'common'
import * as userqa from 'userqa'

export var InfiniteList = React.createClass({
	getInitialState: function () {
		return ({
			elements: this.buildElements(0, 4),
			isInfiniteLoading: false,
			page: 1
		})
	},
	buildElements: function (start, end) {
		var stringOfElements = [];
		var data = this.props.content;
		for (var i = start; i < end; i++) {
			var item = data[i];
			if (item) {
				if (this.props.type === 'question') {
					item.hasSkip = false;
					item.deleteQuestion = userqa.UserQA.delete;
					item.deleteAnswerAfterRespond = userqa.UserQA.deleteAnswerAfterRespond;
					stringOfElements.push(<common.Question key={common.createReactRootIndex()} {...item}/>);
				} else {
					item.deleteAnswer = userqa.UserQA.delete;
					stringOfElements.push(<common.SingleAnswer key={common.createReactRootIndex()} answer={item}/>);
				}
			}
		}

		return (stringOfElements);
	},
	handleInfiniteLoad: function () {
		var that = this;
		if ((this.props.content.length - that.state.page * 4) > 4) {
	        this.setState({
	        	page: ++this.state.page,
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
        } else {
        	var itemsLeft = ((that.state.page * 4) - this.props.content.length);
        	var elemLength = that.state.elements.length,
	                newElements = that.buildElements(elemLength, elemLength + itemsLeft);
	        that.setState({
                elements: that.state.elements.concat(newElements)
            });
        }
	},
	elementInfiniteLoad: function() {
        return <div style = {{textAlign: 'center'}}>
            <img src = {'/static/imgs/load.gif'} width = "30" height = "30"/>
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