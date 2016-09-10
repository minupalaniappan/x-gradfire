import * as common from 'common'

export var _init = function() {
	var sortSelect = document.getElementById('sortSelect');
	sortSelect.addEventListener('change', function(e) {
	  var attr = sortSelect.value;
	  common.refreshWithNewParam('sort', attr);
	});
};