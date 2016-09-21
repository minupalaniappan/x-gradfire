import * as common from 'common'

export var RelatedQuestionSlug = React.createClass({
  render: function () {
    var questions = [];
    this.props.questions.forEach((question) => {
      questions.push(<common.RelatedQuestion {...question} key={common.createReactRootIndex()}/>);
    });
    console.log(questions);
    return (<div>{questions}</div>);
  }
});


export var _init = function() {
	ReactDOM.render(<common.SingleQuestion {...window.question} />, document.getElementById('question-slug'));
	ReactDOM.render(<RelatedQuestionSlug questions={window.related_questions} />, document.getElementById('related-slug'));

}