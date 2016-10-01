import * as common from 'common'

export var InfiniteList = React.createClass({
	getInitialState: function () {
		return ({
			elements: [],
			page: 1,
            isAtEnd: false,
            isInfiniteLoading: false
		})
	},
    hasQuestions: function () {
        this.props.fetchComponentsWithCallback(1, function(elements) {
            this.setState({
                isInfiniteLoading: false
            });
            if (elements.length === 0)
                return (false)
            return (true)
        }.bind(this));
    },
    setInitialPage: function () {
        this.props.fetchComponentsWithCallback(this.state.page, function(elements) {
            console.log(elements);
            if(elements.length == 0) {
                this.setState({
                    isAtEnd: true,
                    isInfiniteLoading: false
                });
            } else {
                this.setState({
                    elements: this.state.elements.concat(elements),
                    isInfiniteLoading: false
                });
                var pageNext = this.state.page + 1;
                this.props.fetchComponentsWithCallback(pageNext, function(elements) {
                    console.log(elements);
                    if (elements.length == 0)
                        this.setState({
                            isAtEnd: true,
                            isInfiniteLoading: false
                        })
                }.bind(this));
            }
        }.bind(this));
    },
	handleInfiniteLoad: function () {
        this.setState({
            isInfiniteLoading: true
        });
        setTimeout(() => {
            if(this.state.isAtEnd) return;
            this.props.fetchComponentsWithCallback(this.state.page++, function(elements) {
                if (elements.length == 0) {
                    this.setState({
                        isAtEnd: true,
                        isInfiniteLoading: false
                    });
                }
                else {
                    this.setState({
                        elements: this.state.elements.concat(elements),
                        isInfiniteLoading: false
                    });
                    var pageNext = this.state.page + 1;
                    this.props.fetchComponentsWithCallback(pageNext, function(elements) {
                        if (elements.length == 0)
                            this.setState({
                                isAtEnd: true,
                                isInfiniteLoading: false
                            })
                    }.bind(this));
                }
            }.bind(this));
        }, 1500);
	},
    componentWillMount: function () {
        this.setInitialPage();
    },
    render: function() {
        var load_text = '', no_question_container, load;
        if (this.state.isAtEnd)
            load_text = 'No more questions';
        else
            load_text = 'Load more questions';

        if (!this.hasQuestions)
            no_question_container = (
                <common.Dummy type = {'course'} />
            );

        if (!this.state.isInfiniteLoading)
            load = (
                <div className = "loadContainer">
                    <button onClick={(this.state.isAtEnd) ? null : this.handleInfiniteLoad} className={(this.state.isAtEnd) ? 'btn btn-green disabled' : "btn btn-green"} style={(this.state.isAtEnd) ? {cursor: 'default'} : {cursor: 'pointer'}}><p>{load_text}</p></button>
                </div>
            );
        else
            load = (<div className = "loadContainer">
                <button className={"btn btn-green"}><img src = {'/static/imgs/loading.gif'} width = "20" height = "20"/><p>Loading...</p></button>
            </div>);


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
                { load }
            </div>
        );
    }
});