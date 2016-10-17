import * as common from 'common'
import { GenericBlock } from 'block'


export var _init = function() {
	ReactDOM.render(<GenericBlock
		column_size = {12}
		columns = {1}
		header = {'Top results'}
		id = {'results'}
		caption = {'Here is what we could find for you'}
		type = {'courses'}
		data={window.RESULTS}
	/>, document.getElementById('results_list'));
	var sortSelect = document.getElementById('sortSelect');
	sortSelect.addEventListener('change', function(e) {
	  var attr = sortSelect.value;
	  common.refreshWithNewParam('sort', attr);
	});
};