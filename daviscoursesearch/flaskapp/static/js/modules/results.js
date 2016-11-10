import * as common from 'common'
import { GenericBlock } from 'block'
import * as cards from 'cards'

export var _init = function() {
	var binaryToggles;
	if (window.USER_META && window.USER_META['role'] === 'student')
		binaryToggles = {Grades: 'grades', 'Hide my completed': 'pslz_no_cc'};
	else
		binaryToggles = {Grades: 'grades'};
	var sortToggles = {Popularity: 'size', Grades: 'avg_grade', 'Available Seats': 'seats_avail', 'Number': 'number'}
	var courseFilters = {'Seats available': 'seats_avail', 'Upper Division': 'ud', 'Lower Division': 'ld'}
	var courseToggles = [
		{title: 'SORT', name: 'sort', toggles: sortToggles, type: 'dropdown'},
		{title: 'TOGGLES', toggles: binaryToggles, type: 'checkbox'},
		{title: 'AREAS', toggles: window.AREAS, type: 'checkbox'},
		{title: 'COURSE FILTERS', toggles: courseFilters, type: 'checkbox'}
	]

	var searchTools = (<common.ToggleBody key = {common.createReactRootIndex()}
						toggles={courseToggles}
						/>);

	var results = window.RESULTS.map((result, index) => {
		return (
			<cards.Template key={common.createReactRootIndex()}
							data = {result}
                            columns = {1}
                            column_size = {12}
                            className = "column-12"
                            {...result}/>
		)
	});
	var resultsWrapper = (<div className="column-12 card-col">
							<div className="column-12">
								<h2>Search results</h2>
							</div>
							<cards.DataHeader key = {common.createReactRootIndex()} meta = {[{align: "left", text: "Subject | Number | Bio | Units | Avg. Grade"}, {align: "right", text: "Grade Trend"}]}/>
							{results}
						</div>);
	ReactDOM.render(searchTools, document.getElementById('searchTools'));
	ReactDOM.render(resultsWrapper, document.getElementById('results_list'));
};

