import * as common from 'common'

export var Template = React.createClass({
  getDefaultProps: function () {
    return ({
      data: []
    });
  },
  render: function () {
    var columns = this.props.columns;
    var columns_size = this.props.column_size;
    var card = this.props.object
    var card = this.props.data.map((element, index) => {
      switch (this.props.object.columns) {
        case 1:
          return (<NumberList
                    key={index}
                    index={index}
                    subject={element.subject}
                    number = {element.number}
                    title = {element.title}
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
    });
    return (
        <div className = {"column-6 card-col"}>
          {card.map((element, index) => {
              return (
                <li key = {index} className = {"column-" + 12/(columns)}>
                  { element }
                </li>
              )
          })}
        </div>
    );
  }
});

export var NumberList = React.createClass({
  render: function () {
    var count = this.props.column_size/this.props.columns;
    return (
      <div className="column-12 list_caption padding-sides-none">
        <div className="column-12 padding-sides-none">
          <a href = "" className = "inline">{this.props.subject}{this.props.number}<p className="small inline margin-side-1">{this.props.title}</p></a>
        </div>
        <div className="column-12 qaheader padding-sides-none padding-vert-none">
          <p className="small">4 units</p>
          <span className="dot"></span>
          <p className="small">
            10 students waitlisted
          </p>
          <span className="dot"></span>
          <p className="small">4 answers</p>
          <span className="dot"></span>
          <p className="small">Avg. Grade: B</p>
        </div>
      </div>
    );
  }
});