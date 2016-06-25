import * as common from 'common'

var onFilterChange = function(e) {
	  var filter_link = e.target.parentNode.getElementsByTagName('a')[0];
	  if(!filter_link.click) {
	    window.location = filter_link.getAttribute('href');
	    return;
	  }
	  filter_link.click();
}

var onTermChange = function(e) {
  var key = e.target.name;
  var value = e.target.selectedOptions[0].value;
  common.refreshWithNewParam(key, value);
}

export function _init() {
  var filter_checkboxes = document.getElementsByClassName('filter_checkbox');
  for(var i = 0; i < filter_checkboxes.length; i++) {
    filter_checkboxes[i].addEventListener('change', onFilterChange);
  }

  var sortSelect = document.getElementById('sortSelect');
  sortSelect.addEventListener('change', function(e) {
    var attr = sortSelect.value;
    common.refreshWithNewParam('sort', attr);
  });
}