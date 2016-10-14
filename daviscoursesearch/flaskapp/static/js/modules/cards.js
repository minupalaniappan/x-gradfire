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
    var card = this.props.data.map((element, index) => {
      switch (columns) {
        case 1:
          return (<Course1List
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
          return (<Course4List
                    key={index}
                    index={index}
                    subject={element.subject}
                    number = {element.number}
                    title = {element.title}
                    columns = {columns}
                    column_size = {columns_size}
                  />);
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
        <div className = {"card-col column-12"}>
          {card.map((element, index) => {
              return (
                <li className = {"column-" + 12/(columns)}>
                  { element }
                </li>
              )
          })}
        </div>
    );
  }
});

export var Course1List = React.createClass({
  render: function () {
    var count = this.props.column_size/this.props.columns;
    return (
      <div key={this.props.index} className = "column-12">
            <h4 className = "column-2">{this.props.index+1}.</h4>
            <div className = "column-10">
              <h6>{this.props.subject}{this.props.number}</h6>
              <p className="regular">{this.props.title}</p>
            </div>
      </div>
    );
  }
})

export var Course4List = React.createClass({
  render: function () {
    console.log(this.props.column_size/this.props.columns);
    var count = this.props.column_size/this.props.columns;
    return (
      <div key={this.props.index} className = "column-12">
            <h4 className = "column-2">{this.props.index+1}.</h4>
            <div className = "column-10">
              <h6>{this.props.subject}{this.props.number}</h6>
              <p className="regular">{this.props.title}</p>
            </div>
      </div>
    );
  }
})