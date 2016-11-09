import * as common from 'common'
import * as update from 'update'
import * as graph from 'graph'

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
                      {...this.props}
                      {...this.props.data}
                    />);
            break;
          case 2:
            break;
          case 3:
            break;
          case 4:
            element = (<Catalog
                        key={common.createReactRootIndex()}
                        index={common.createReactRootIndex()}
                        {...this.props}
                      />)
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
            {(!this.props.preloadedElement) ? (<div className={"column-12 padding-none"} key = {common.createReactRootIndex()}>
              { element }
            </div>) : (<div key = {common.createReactRootIndex()} className={"column-12 padding-none"}>{ element }</div>)}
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
    url: null, 
    labels: [],
    counts: [],
    title: null, 
    number: null, 
    subject: null
    })
  },
  getInitialState: function () {
    return ({
      graph: null
    })
  }, 
  render: function () {
    var count = this.props.column_size/this.props.columns;
    let answer_count = null;
    let that = this;
    common.fetchGrades(this.props.subject, this.props.number, (data) => {
      that.setState({
        graph: (<graph.LineChart labels={Object.keys(data)} counts={Object.values(data)}/>)
      })
    });
    if(this.props.answer_count != null) {
      aggregates = (<div>
          <p className="regular">{this.props.small} answers</p>
          <span className="dot"></span></div>);
    }

    let available_seats = null;
    if(this.props.available_seats != null) {
      available_seats = (<div><p className="regular">
        {this.props.available_seats} available seats
      </p>
      <span className="dot"></span></div>);
    }

    let average_grade = null;
    if(this.props.avg_grade_letter != null) {
      average_grade = (<p className="small">Avg. Grade: <span className="spanbold span-logo">{this.props.avg_grade_letter}</span></p>);
    }

    //<p className="column-12 paddingNoneHorizontal small oneline-ellipsis">{(this.props.description) ? this.props.description : "Cannot find description"}</p>
    var units = null;    
    if (this.props.units_frmt) {
      units = (<div><p className="small">{this.props.units_frmt} units</p><span className="dot"></span></div>);
    }
    return (
      <div className="column-12 list_caption padding-combo-3-1">
        <div className="inline middle">
          <a href = {this.props.url} className = "inline large">{this.props.subject} {this.props.number.replace(/\b0+/g, '')}<span className="inline margin-side-1">{this.props.title}</span></a>
        </div>
        <div className="qaheader padding-vert-none inline middle">
          {units}
          {available_seats}
          {answer_count}
          {average_grade}
        </div>
        <div className={"inline middle"} style = {{float: "right"}}>
          { this.state.graph }
        </div>
      </div>
    );
  }
});

export var Catalog = React.createClass({
  getDefaultProps: function () {
    return ({
      subject_name: null,
      code: null,
      numbers: []
    })
  },
  render: function () {
    var title = this.props.subject_name;
    var subject = this.props.code;
    var courses = this.props.numbers;
    var renderedCourses = courses.map((course, index) => {
      return (
        <p key = {common.createReactRootIndex()} className="link padding-1"><a href = {"/course/" + subject + "/" + course}>{subject + " " + course}</a></p>
      )
    });
    return (
      <div className = {"center margin-vert-3"}>
        <h3><a href = {"/search?q=" + subject} style={{fontSize: "13px"}}>{title}</a></h3>
        <div className = "padding-1">{renderedCourses}</div>
      </div>
    )
  }
})

export var DataHeader = React.createClass({
  getDefaultProps: function () {
    return ({
      meta: []
    })
  },
  render: function () {
    var components = this.props.meta.map((element, index) => {
      return (
        (<p key = {common.createReactRootIndex()} className={"inline small"} style = {{float: element['align']}}>{element['text']}</p>)
      )
    })
    return (
      <div className="column-12"> 
        { components }
      </div>
    )
  }
});

