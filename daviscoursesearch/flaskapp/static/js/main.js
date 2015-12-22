var DCS = {
  course: {
    updateAddedCoursesOnClick: function(e) {
        var add_course = e.target.className.indexOf('add_course_btn') != -1;
        var del_course = !add_course;

        var endpoint = '';
        if(add_course) {
          endpoint = '/api/add_course';
        }
        else {
          endpoint = '/api/del_course';
        }

        var xhr = new XMLHttpRequest();

        xhr.onreadystatechange = function() {
          if (xhr.readyState == XMLHttpRequest.DONE) {
            if(add_course) {
              e.target.innerText = '-';
              e.target.className = e.target.className.replace('add_course_btn', 'del_course_btn');
            } else {
              e.target.innerText = '+';
              e.target.className = e.target.className.replace('del_course_btn', 'add_course_btn');
            }
          }
        };

        xhr.open('POST', endpoint);
        var formData = new FormData();
        formData.append('course_id', e.target.dataset.courseid);
        xhr.send(formData);
    },
    _init: function() {
      var add_course_btns = document.getElementsByClassName('update_added_courses');
      for(var i = 0; i < add_course_btns.length; i++) {
        add_course_btns[i].addEventListener('click', this.updateAddedCoursesOnClick.bind(this));
      }
    }
  },
  results: {
    onFilterChange: function(e) {
      var filter_link = e.target.parentNode.getElementsByTagName('a')[0];
      if(!filter_link.click) {
        window.location = filter_link.getAttribute('href');
        return;
      }
      filter_link.click();
    },
    _init: function() {
      var filter_checkboxes = document.getElementsByClassName('filter_checkbox');
      for(var i = 0; i < filter_checkboxes.length; i++) {
        filter_checkboxes[i].addEventListener('change', this.onFilterChange);
      }
    }
  },
  signup: {
    addMajor: function(e) {
      var new_major_select = this.major_select.cloneNode(true);
      new_major_select.name = 'major_' + (Math.floor(Math.random() * 100000)).toString();
      this.major_input_container.appendChild(new_major_select);
    },
    _init: function() {
      this.major_input_container = document.getElementById('major_input_container');
      this.major_select = document.getElementsByClassName('major_select')[0];

      var add_major_btn = document.getElementById('add_major');
      add_major_btn.addEventListener('click', this.addMajor.bind(this));
    }
  },
  start: function() {
    var active_page = document.body.dataset.page;
    this[active_page]._init();
  }
};

DCS.start();