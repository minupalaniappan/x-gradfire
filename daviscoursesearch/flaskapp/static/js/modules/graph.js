import * as update from 'update'


var GradeDistributionBody = React.createClass({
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
			options.push(<option value = {instructor}>{instructor}</option>);
		});

		return (options);
	},
	buildTerms: function () {
		var terms = update.fetchTerms(window.COURSE['grades'], this.state.instructor);
		var options = [];

		terms.forEach(term => {
			options.push(<option value = {term['term_month'], term['term_year']}>{term['term_month'], term['term_year']}</option>);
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
	render: function () {
		var instructors = this.buildInstructors();
		var terms = this.buildTerms();
		var chart = this.buildChart();
		return (
			<div>
				<div class="form-group">
	                <label>PROFESSOR</label>
	                <div class="dropdown-wrapper">
	                    <div class="dropdown-select">
	                        <div class="dropdown-select-text dropdown-small">
	                            <span class="dropdown-select-value">
	                                {this.state.instructor}
	                            </span>
	                            <i class="dropdown-select-arrow fa fa-chevron-down"></i>
	                        </div>
	                        <select id = "select_teacher_per_term_data" onChange={this.changeInstructor} value = {this.state.instructor}>
	                        	{ instructors }
	                        </select>
	                    </div>
	                </div>
	            </div>
	            <div class="dropdown-wrapper">
	                <div class="dropdown-select">
	                    <div class="dropdown-select-text dropdown-small">
	                        <span class="dropdown-select-value">
	                            {this.state.term}
	                        </span>
	                        <i class="dropdown-select-arrow fa fa-chevron-down"></i>
	                    </div>
	                    <select id = "select_teacher_per_term_data" onChange={this.changeTerm} value = {this.state.term}>
	                    	{ terms }
	                    </select>
	                </div>
	            </div>
	            { chart }
            </div>
		)
	}
});

var GradeChart = React.createClass({
	render: function () {
		return (
			<chart.Line data={this.props.data} options={this.props.options} width="1100" height="150" />
		)
	}
});