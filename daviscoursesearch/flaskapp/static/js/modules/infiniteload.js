import * as common from 'common'

export var InfiniteList = React.createClass({
	getInitialState: function () {
		return ({
			elements: [],
			page: 1,
            isAtEnd: false,
		})
	},
    hasQuestions: function () {
        this.props.fetchComponentsWithCallback(1, function(elements) {
            return (false);
            if (elements.length === 0)
                return (false)
            return (true)
        }.bind(this));
    },
    setInitialPage: function () {
        this.props.fetchComponentsWithCallback(this.state.page, function(elements) {
            if(elements.length == 0) {
                this.setState({
                    isAtEnd: true,
                });
            } else {
                this.setState({
                    elements: this.state.elements.concat(elements),
                });
                var pageNext = this.state.page + 1;
                this.props.fetchComponentsWithCallback(pageNext, function(elements) {
                    if (elements.length == 0)
                        this.setState({
                            isAtEnd: true
                        })
                }.bind(this));
            }
        }.bind(this));
    },
	handleInfiniteLoad: function () {
        if(this.state.isAtEnd) return;
		this.props.fetchComponentsWithCallback(this.state.page++, function(elements) {
            if (elements.length == 0) {
                this.setState({
                    isAtEnd: true,
                });
            }
            else {
                this.setState({
                    elements: this.state.elements.concat(elements),
                });
                var pageNext = this.state.page + 1;
                this.props.fetchComponentsWithCallback(pageNext, function(elements) {
                    if (elements.length == 0)
                        this.setState({
                            isAtEnd: true
                        })
                }.bind(this));
            }
        }.bind(this))
	},
    componentWillMount: function () {
        this.setInitialPage();
    },
    render: function() {
        var load_text = '', no_question_container;
        if (this.state.isAtEnd)
            load_text = 'No more questions';
        else
            load_text = 'Load more questions';

        if (this.hasQuestions)
            no_question_container = (
                <common.Dummy type = {'course'} />
            );


        return (
            <div>
                { no_question_container }
                <Infinite
                             ref="infinite"
                             containerHeight={250}
            				 elementHeight = {100}
                             useWindowAsScrollContainer>
                            {this.state.elements}
                </Infinite>
                <div className = "loadContainer">
                    <button onClick={this.handleInfiniteLoad} className={(this.state.isAtEnd) ? 'btn btn-green disabled' : "btn btn-green"}>{load_text}</button>
                </div>
            </div>
        );
    }
});