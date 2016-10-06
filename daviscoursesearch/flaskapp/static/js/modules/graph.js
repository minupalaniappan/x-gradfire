import * as common from 'common'
import * as update from 'update'


export var GradeDistributionBody = React.createClass({
	getInitialState: function () {
		return ({
			instructor: this.props.instructor,
			term: this.props.term
		});
	},
	buildInstructors: function () {
		var instructors = this.props.instructors;
		var options = [];

		instructors.forEach(instructor => {
			options.push(<option key={common.createReactRootIndex()} value = {instructor}>{instructor}</option>);
		});

		return (options);
	},
	buildTerms: function () {
		var terms = update.fetchTerms(window.COURSE['grades'], this.state.instructor);
		var options = [];

		terms.forEach(term => {
			options.push(<option key={common.createReactRootIndex()} value = {term['term_month'] + "," + term['term_year']}>{term['term_month'] + "," + term['term_year']}</option>);
		});

		return (options);
	},
	buildChart: function () {
		var term = this.state.term.split(",")[0];
		var year = this.state.term.split(",")[1];
		var chartObject = update.findGradeDistributionData(window.COURSE['grades'],
						 								   this.state.instructor,
						 								   term,
						 								   year);

		return (<GradeChart data={chartObject} />);
	},
	changeInstructor: function (event) {
		var newTerm = update.fetchTerms(window.COURSE['grades'], event.target.value)[0];
		var termVal = newTerm['term_month'] + "," + newTerm['term_year'];
		this.setState({
			instructor: event.target.value,
			term: termVal
		});
	},
	changeTerm: function (event) {
		this.setState({
			term: event.target.value
		});
	},
	render: function () {
		var instructors = this.buildInstructors();
		var terms = this.buildTerms();
		var chart = this.buildChart();

		return (
			<div>
				<div className="form-group">
	                <label>PROFESSOR</label>
	                <div className="dropdown-wrapper">
	                    <div className="dropdown-select">
	                        <div className="dropdown-select-text dropdown-small">
	                            <span className="dropdown-select-value">
	                                {this.state.instructor}
	                            </span>
	                            <i className="dropdown-select-arrow fa fa-chevron-down"></i>
	                        </div>
	                        <select id = "select_teacher_per_term_data" onChange={this.changeInstructor} value = {this.state.instructor}>
	                        	{ instructors }
	                        </select>
	                    </div>
	                </div>
	            </div>
	            <div className="form-group">
	                <label>TERMS</label>
	                <div className="dropdown-wrapper">
		                <div className="dropdown-select">
		                    <div className="dropdown-select-text dropdown-small">
		                        <span className="dropdown-select-value">
		                            {this.state.term}
		                        </span>
		                        <i className="dropdown-select-arrow fa fa-chevron-down"></i>
		                    </div>
		                    <select id = "select_teacher_per_term_data" onChange={this.changeTerm} value = {this.state.term}>
		                    	{ terms }
		                    </select>
		                </div>
		            </div>
	            </div>
	            { chart }
            </div>
		)
	}
});



export var GradeChart = React.createClass({
	componentDidMount: function () {
	    this.updateCanvas();
    },
    componentDidUpdate: function () {
    	if (window.COURSE['gradechart'])
    		window.COURSE['gradechart'].destroy();

    	this.updateCanvas();
    },
    updateCanvas: function () {
        const ctx = this.refs.canvas.getContext('2d');
        this.loadGraph(ctx);
    },
    loadGraph: function (ctxRef) {

    	var grades = this.props.data;
    	var indexOfAverageGrade = grades['letters'].indexOf(grades['avg_letter_grade']);

    	backgroundColorArray = [];
	    hoverBackgroundColorArray = [];
	    borderColorArray = [];
	    borderColorHoverArray = [];

	    for (var i = 0; i < grades['letters'].length; i++) {
		    if(i == indexOfAverageGrade) {
		      backgroundColorArray.push("#FF4262");
		      hoverBackgroundColorArray.push("#FF4262");
		      borderColorArray.push("#FF4262");
		      borderColorHoverArray.push("#FF4262");
		    } else {
		      backgroundColorArray.push("#C2D1FF");
		      hoverBackgroundColorArray.push("#C2D1FF");
		      borderColorArray.push("#295EFF");
		      borderColorHoverArray.push("#295EFF");
		    }
		}

		var data = {
		    labels: grades['letters'],
		    datasets: [{
		        label: "Grade Distributions for " + grades['instructor'],
		        backgroundColor: backgroundColorArray,
		        borderColor: borderColorArray,
		        borderWidth: 1,
		        hoverBackgroundColor: hoverBackgroundColorArray,
		        hoverBorderColor: borderColorHoverArray,
		        data: grades['distributions']
		    }],
		};

		var myBarChart = new Chart(ctxRef, {
	        type: 'bar',
	        data: data,
	        options: {
		        legend: {
		          display: false
		        },
		        animation: false,
		        scales: {
		          yAxes: [{
		            ticks: {
		              callback: function(value, index, ticks) {
		                return (value + '%');
		              }
		            },
		          }]
		        },
		        tooltips : {
		          callbacks: {
		             title: function(tooltipItems, data) {
		              return(grades['counts'][tooltipItems[0]['index']] + " students");
		            },
		             label: function(tooltipItems, data) {
		              if(indexOfAverageGrade == tooltipItems['index']) {
		                return(grades['distributions'][tooltipItems['index']].toFixed(2) + "% " + grades['letters'][tooltipItems['index']] + "'s (average)");
		              } else {
		                return(grades['distributions'][tooltipItems['index']].toFixed(2) + "% " + grades['letters'][tooltipItems['index']] + "'s");
		              }
		            }
		          }
		        }
	        }
	    });

	    window.COURSE['gradechart'] = myBarChart;

    },
 	render: function () {
		return (
			<div><canvas ref = "canvas" style = {{height: 'auto', width: '100%'}}/></div>
		)
	}
});