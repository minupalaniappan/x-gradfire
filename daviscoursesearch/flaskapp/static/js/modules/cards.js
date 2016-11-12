import * as common from 'common'
import * as update from 'update'
import * as graph from 'graph'

export var Template = React.createClass({
  getDefaultProps: function () {
    return ({
      datapoints: []
    });
  },
  render: function () {
    var element = (<Row datapoints = {this.props.datapoints} 
                        url = {this.props.url}
                        subject = {this.props.subject}
                        number = {this.props.number}
                        title = {this.props.title} />); 
    return (
      <div key = {common.createReactRootIndex()} className={"column-12 padding-none"}>{ element }</div>
    );
    }
});

export var Row = React.createClass({
  buildDataBlock: function () {
    var subdata = (<div>
                    {this.props.datapoints.map((datapoint, index) => {
                      if (this.props.datapoints[index+1])
                        return (<div key = {common.createReactRootIndex()}><p key = {common.createReactRootIndex()} className="small inline middle">{datapoint}</p><span className="dot"></span></div>); 
                      else
                        return (<div key = {common.createReactRootIndex()}><p key = {common.createReactRootIndex()} className="small inline middle">{datapoint}</p></div>); 

                    })}
                  </div>); 
    return (subdata);
  },
  render: function () {
    var subdata = this.buildDataBlock();
    return (
      <div className="column-12 list_caption padding-combo-3-1">
        <div className="inline middle">
          <a href = {this.props.url} className = "inline large no-wrap">{this.props.subject} {this.props.number.replace(/\b0+/g, '')}&nbsp;{this.props.title}</a>
        </div>
        <div className="qaheader padding-vert-none inline middle float-right right">
          { subdata }
        </div>
      </div>
    );
  }
});

