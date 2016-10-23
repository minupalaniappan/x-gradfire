import * as common from 'common'
import { GenericBlock } from 'block'
import * as cards from 'cards'


export var _init = function() {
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
	var resultsWrapper = (<div className="column-12 card-col">{results}</div>)
	ReactDOM.render(resultsWrapper, document.getElementById('results_list'));
	var sortSelect = document.getElementById('sortSelect');
	sortSelect.addEventListener('change', function(e) {
	  var attr = sortSelect.value;
	  common.refreshWithNewParam('sort', attr);
	});
};

