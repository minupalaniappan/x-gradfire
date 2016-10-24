import * as common from 'common'

export var Template = React.createClass({
  getDefaultProps: function () {
    return ({
      preloadedElement: null
    });
  },
  render: function () {
    var columns = this.props.columns;
    var columns_size = this.props.column_size;
    var element;
    if (this.props.preloadedElement)
      element = this.props.preloadedElement
    else
      switch (columns) {
          case 1:
            element = (<NumberList
                      key={common.createReactRootIndex()}
                      index={common.createReactRootIndex()}
                      subject={this.props.subject}
                      number = {this.props.number}
                      title = {this.props.title}
                      {...this.props.data}
                      columns = {columns}
                      column_size = {columns_size}
                    />);
            break;
          case 2:
            break;
          case 3:
            break;
          case 4:
            break;
          case 5:
            break;
          case 6:
            break;
          default:
            break;
        }
    return (
        <div className = {"column-" + 12/(columns) + " padding-none"}>
            {(!this.props.preloadedElement) ? (<li key = {common.createReactRootIndex()}>
              { element }
            </li>) : (<div key = {common.createReactRootIndex()} className={"column-12 padding-none"}>{ element }</div>)}
        </div>
    );
    }
});

export var NumberList = React.createClass({
  getDefaultProps: function () {
    return ({units_frmt: null,
    answer_count: null,
    waitlist_length: null,
    avg_grade_letter: null,
    url: null
    })
  },
  render: function () {
    var count = this.props.column_size/this.props.columns;
    return (
      <div className="column-12 list_caption padding-1 padding-sides-none">
        <div className="padding-sides-none">
          <a href = {this.props.url} className = "inline large">{this.props.subject}{this.props.number}<span className="inline margin-side-1">{this.props.title}</span></a>
        </div>
        <div className="qaheader padding-sides-none padding-vert-none">
          <p className="regular">{this.props.units_frmt} units</p>
          <span className="dot"></span>
          <p className="regular">
            {this.props.waitlist_length} students waitlisted
          </p>
          <span className="dot"></span>
          <p className="regular">{this.props.answer_count} answers</p>
          <span className="dot"></span>
          <p className="regular">Avg. Grade: {this.props.avg_grade_letter}</p>
        </div>
      </div>
    );
  }
});