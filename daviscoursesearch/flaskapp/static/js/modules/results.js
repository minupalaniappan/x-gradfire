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

	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {1}
		header = {'Top results'}
		id = {'results'}
		caption = {'Here is what we could find for you'}
		type = {'courses'}
		data={results}
	/>, document.getElementById('results_list'));
	var sortSelect = document.getElementById('sortSelect');
	sortSelect.addEventListener('change', function(e) {
	  var attr = sortSelect.value;
	  common.refreshWithNewParam('sort', attr);
	});
};