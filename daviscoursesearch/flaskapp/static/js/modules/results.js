import * as common from 'common'
import { GenericBlock } from 'block'
import * as cards from 'cards'

export var _init = function() {
	var courseToggles = {
		Grades: 'grades',
		Completed: 'pslz_no_cc',
	}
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
	var resultsWrapper = (<div className="column-12 card-col"><div className="column-12"><h2>Search results</h2></div>{results}</div>);
	var geToggles = (<common.Toggles toggles={window.AREAS}/>);
	var componentToggles = (<common.Toggles toggles={courseToggles}/>);
	ReactDOM.render(geToggles, document.getElementById('areas'));
	ReactDOM.render(componentToggles, document.getElementById('component'));
	ReactDOM.render(resultsWrapper, document.getElementById('results_list'));
};

