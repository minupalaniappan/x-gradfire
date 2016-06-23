export var results = {
	onFilterChange: function(e) {
	  var filter_link = e.target.parentNode.getElementsByTagName('a')[0];
	  if(!filter_link.click) {
	    window.location = filter_link.getAttribute('href');
	    return;
	  }
	  filter_link.click();
	},
	onTermChange: function(e) {
	  var key = e.target.name;
	  var value = e.target.selectedOptions[0].value;
	  DCS.common.refreshWithNewParam(key, value);
	},
	_init: function() {
	  var filter_checkboxes = document.getElementsByClassName('filter_checkbox');
	  for(var i = 0; i < filter_checkboxes.length; i++) {
	    filter_checkboxes[i].addEventListener('change', this.onFilterChange);
	  }

	  var sortSelect = document.getElementById('sortSelect');
	  sortSelect.addEventListener('change', function(e) {
	    var attr = sortSelect.value;
	    DCS.common.refreshWithNewParam('sort', attr);
	  });
	}
}