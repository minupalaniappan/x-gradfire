import * as common from 'common'
import * as update from 'update'
import {UtilFuncs} from 'chartutils';
import * as tooltip from 'tooltip'

export var StackedBarChart = React.createClass({
  propTypes: {
    points: React.PropTypes.arrayOf(React.PropTypes.shape({
      x: React.PropTypes.number.isRequired,
      y: React.PropTypes.array.isRequired,
      label: React.PropTypes.string
    })),
    interval: React.PropTypes.string,
    height: React.PropTypes.number,
    width: React.PropTypes.number,
    placement: React.PropTypes.string,
    label: React.PropTypes.string,
    markers: React.PropTypes.arrayOf(React.PropTypes.shape({
      x: React.PropTypes.number.isRequired,
      label: React.PropTypes.string
    })),
    tooltip: React.PropTypes.func,
    barClasses: React.PropTypes.array
  },

  mixins: [
    tooltip.tooltipfunc(function () {
      let chart = this;

      return {
        html: true,
        placement: this.props.placement,
        selector: '.tip',
        viewport: this.props.viewport,

        // This callback is fired when the user hovers over the
        // barchart / triggers tooltip rendering. This is better
        // than using data-title, which renders up-front for each
        // StackedBarChart (slow).
        title: function (instance) {
          // `this` is the targeted element
          let pointIdx = this.getAttribute('data-point-index');
          let tooltipFunc = chart.props.tooltip || chart.renderTooltip;

          if (pointIdx)
            return tooltipFunc(
              chart.props.points[pointIdx],
              pointIdx,
              chart,
          );
          else
            return this.getAttribute('data-title');
        }
      };
    })
  ],

  statics: {
    getInterval(points) {
      return points.length > 1 ? points[1].x - points[0].x : null;
    }
  },

  getDefaultProps() {
    return {
      className: '',
      height: null,
      label: 'students',
      placement: 'bottom',
      points: [],
      markers: [],
      width: null,
      barClasses: ['chart-bar'],
      tooltip: this.renderTooltip,
    };
  },

  getInitialState() {
    return {
      interval: StackedBarChart.getInterval(this.props.points)
    };
  },

  componentWillReceiveProps(nextProps) {
    if (nextProps.points) {
      this.setState({
        interval: StackedBarChart.getInterval(nextProps.points)
      });
    }
  },

  shouldComponentUpdate(nextProps, nextState) {
    return !UtilFuncs.valueIsEqual(this.props, nextProps, true);
  },

  floatFormat(number, places) {
    let multi = Math.pow(10, places);
    return parseInt(number * multi, 10) / multi;
  },

  timeLabelAsHour(point) {
    let timeMoment = moment(point.x * 1000);
    let nextMoment = timeMoment.clone().add(59, 'minute');

    return (
      '<span>' +
        timeMoment.format('LL') + '<br />' +
        timeMoment.format('LT') + '  &#8594; ' + nextMoment.format('LT') +
      '</span>'
    );
  },

  timeLabelAsDay(point) {
    let timeMoment = moment(point.x * 1000);

    return (
      '<span>' +
        timeMoment.format('LL') +
      '</span>'
    );
  },

  timeLabelAsRange(interval, point) {
    let timeMoment = moment(point.x * 1000);
    let nextMoment = timeMoment.clone().add(interval - 1, 'second');

    return (
      '<span>' +
        // e.g. Aug 23rd, 12:50 pm
        timeMoment.format('MMM Do, h:mm a') +
        ' &#8594 ' + nextMoment.format('MMM Do, h:mm a') +
      '</span>'
    );
  },

  timeLabelAsFull(point) {
    let timeMoment = moment(point.x * 1000);
    return timeMoment.format('lll');
  },

  getTimeLabel(point) {
    switch (this.state.interval) {
      case 3600:
        return this.timeLabelAsHour(point);
      case 86400:
        return this.timeLabelAsDay(point);
      case null:
        return this.timeLabelAsFull(point);
      default:
        return this.timeLabelAsRange(this.state.interval, point);
    }
  },

  maxPointValue() {
    let maxval = 10;
    this.props.points.forEach((point) => {
      let totalY = 0;
      point.y.forEach((y) => {
        totalY += y;
      });
      if (totalY > maxval) {
        maxval = totalY;
      }
    });
    return maxval;
  },

  renderMarker(marker) {
    let timeLabel = moment(marker.x * 1000).format('lll');
    let title = (
      '<div style="width:130px">' +
        marker.label + '<br/>' +
        timeLabel +
      '</div>'
    );
    let className = 'chart-marker tip ' + (marker.className || '');

    // example key: m-last-seen-22811123, m-first-seen-228191
    let key = ['m', marker.className, marker.x].join('-');

    return (
      <a key={key} className={className} data-title={title}>
        <span>{marker.label}</span>
      </a>
    );
  },

  renderTooltip(point, pointIdx) {
    let timeLabel = this.getTimeLabel(point);
    let totalY = 0;
    for (let i = 0; i < point.y.length; i++) {
      totalY += point.y[i];
    }
    let title = (
      '<div style="width:130px">' +
        `<div class="time-label">${timeLabel}</div>` +
        `<div class="value-label">${UtilFuncs.intcomma(totalY)} ${this.props.label}</div>` +
      '</div>'
    );
    if (point.label) {
      title += '<div>(' + point.label + ')</div>';
    }
    return title;
  },

  renderChartColumn(pointIdx, maxval, pointWidth) {
    let point = this.props.points[pointIdx];
    let totalY = 0;
    for (let i = 0; i < point.y.length; i++) {
      totalY += point.y[i];
    }
    let totalPct = totalY / maxval;
    let prevPct = 0;
    let pts = point.y.map((y, i) => {
        let pct = totalY && this.floatFormat((y / totalY) * totalPct * 99, 2);
        let pt = (
          <span key={i} className={this.props.barClasses[i]}
                style={{height: pct + '%', bottom: prevPct + '%'}}>{y}</span>
        );
        prevPct += pct;
        return pt;
     });
    return (
      <a key={point.x}
         className="chart-column tip"
         data-point-index={pointIdx}
         style={{width: pointWidth}}
       >
       {pts}
      </a>
    );
  },

  renderChart() {
    let points = this.props.points;
    let pointWidth = this.floatFormat(100.0 / points.length, 2) + '%';

    let maxval = this.maxPointValue();

    let markers = this.props.markers.slice();

    let children = [];
    points.forEach((point, pointIdx) => {
      while(markers.length && markers[0].x <= point.x) {
        children.push(this.renderMarker(markers.shift()));
      }

      children.push(this.renderChartColumn(pointIdx, maxval, pointWidth));
    });

    // in bizarre case where markers never got rendered, render them last
    // NOTE: should this ever happen?
    markers.forEach((marker) => {
      children.push(this.renderMarker(marker));
    });

    return children;
  },

  render() {
    let figureClass = [this.props.className, 'barchart'].join(' ');
    let maxval = this.maxPointValue();

    return (
      <figure className={figureClass} height={this.props.height} width={this.props.width}>
        <span className="max-y">{maxval}</span>
        <span className="min-y">0</span>
        <span>{this.renderChart()}</span>
      </figure>
    );
  }
});

export var BarChart = React.createClass({
  propTypes: {
    points: React.PropTypes.arrayOf(React.PropTypes.shape({
      x: React.PropTypes.number.isRequired,
      y: React.PropTypes.number.isRequired,
      label: React.PropTypes.string
    })),
    interval: React.PropTypes.string,
    height: React.PropTypes.number,
    width: React.PropTypes.number,
    placement: React.PropTypes.string,
    label: React.PropTypes.string,
    markers: React.PropTypes.arrayOf(React.PropTypes.shape({
      x: React.PropTypes.number.isRequired,
      label: React.PropTypes.string
    }))
  },

  getDefaultProps() {
    return {
      points: [],
    };
  },


  render() {
    let points = this.props.points.map((point) => {
      return {x: point.x, y: [point.y]};
    });
    let props = Object.assign({}, this.props, {points: points});
    return <StackedBarChart {...props} />;
  }
});

export var GraphWarning = React.createClass({
	getDefaultProps: function () {
		return ({
			imageUrl: null,
			message: null,
			url: null
		})
	}, 
	render: function () {
		return (
			<a href = {this.props.url}>
				<div>
					<img src = {this.props.imageUrl} />
					<p>{this.props.message}</p>
				</div>
			</a>
		)
	}
});

export var GradeDistribution = React.createClass({
    getDefaultProps: function () {
        return ({
          grades: [], 
        });
    },
    getInitialState: function () {
      var initialRecord = this.props.grades[0]; 
      return ({
        instructor: initialRecord.instructor,
        term: initialRecord.term_month,
        year: initialRecord.term_year
      });
    }, 
    changeTerm: function (event) {
      var term = event.target.value.substring(4, event.target.value.length);
      var year = event.target.value.substring(0, 4);
      this.setState ({
        term: parseInt(term),
        year: parseInt(year)
      });
    }, 
    changeInstructor: function (event) {
      var newSet = _.findWhere(this.props.grades, {instructor: event.target.value});
      this.setState ({
        instructor: event.target.value,
        term: newSet.term_month,
        year: newSet.term_year
      });
    }, 
    fetchTerms: function () {
      var listOfObjectsWithInstructorName = _.where(this.props.grades, {instructor: this.state.instructor});
      
      var termsListWithInstructorName = _.map(listOfObjectsWithInstructorName, (distribution) => { 
        return ({month: distribution.term_month, year: distribution.term_year}) 
      });

      var selectTerm = (
        <select value={this.state.year.toString()+this.state.term.toString()} onChange={this.changeTerm}>
          {
            termsListWithInstructorName.map((term) => {
              return (<option key = {common.createReactRootIndex()} value={term.year.toString()+term.month.toString()}>{window.PRETTY_SESSION_BY_MONTH[term.month] + ", " + term.year}</option>)
            })
          }
        </select>
      )
      return (selectTerm);
    }, 
    fetchInstructors: function () {
      var instructors = _.map(this.props.grades, (record) => { return (record.instructor) });
      var selectInstructor = (
        <select value={this.state.instructor} onChange={this.changeInstructor}>
          {
            instructors.map((instructor) => {
              return (<option key = {common.createReactRootIndex()} value={instructor}>{instructor}</option>)
            }) 
          }
        </select>
      )

      return (selectInstructor);
    }, 
    fetchDataForCurrentState: function () {
      var instructor = this.state.instructor;
      var term = this.state.term;
      var year = this.state.year;
      var key = {
        instructor: instructor,
        term_month: term,
        term_year: year
      }

      return (_.findWhere(this.props.grades, key));  
    }, 
    renderGraph: function () {
      var terms = this.fetchTerms(); 
      var instructors = this.fetchInstructors(); 
      var data = this.fetchDataForCurrentState();
      var points = data.letters.map((letter_grade, index) => {
        return (
          {
            x: common.createReactRootIndex(), 
            y: [parseInt(data.distributions[index])], 
            count: data.counts[index], 
            average: data.avg_letter_grade
          }
        );
      }); 
      return (
        <div className="chart-wrapper">
          { terms }
          { instructors }
          <StackedBarChart
              points={points}
              markers={[]}
              placement={'bottom'}
              barClasses={["received"]}
              height={150}
              width={null}
              className="sparkline dashboard-sparkline" />
        </div>
      );
    }, 
    render: function () {
      var graph = this.renderGraph();
      return (
        <div>{graph}</div>
      );
    }
});