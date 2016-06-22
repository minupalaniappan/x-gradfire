export var profile = {
    loadSpecificClasses: function (e, domcourse) {
      var currentDOMs = document.getElementsByClassName('rightSideDrawer');
      if(!currentDOMs.length) {
        this.createContainerToParent(e, domcourse);
      } else {
        if(currentDOMs[0].id !== e.id) {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
          this.createContainerToParent(e, domcourse);
        }
        else {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
        }
      }
    },
    createContainerToParent: function (e, domcourse) {
      var drawer = document.createElement('div');
      var parent = e.parentNode.parentNode;
      drawer.className = 'rightSideDrawer';
      drawer.id = e.id;
      for (var i = 0; i < domcourse.length; i++) {
        var courseObj = this.appendCourseToParent(domcourse[i]);
        drawer.appendChild(courseObj);
      }
      parent.appendChild(drawer);
    },
    appendCourseToParent: function (courseObj) {
      var courseContainer = document.createElement('div');
      courseContainer.className = 'course_container dropdownDivider';
      var courseText;

      if(courseObj['url']) {
        courseText = document.createElement('a');
        courseText.href = courseObj['url'];
      } else {
        courseText = document.createElement('p');
      }
      courseText.textContent = courseObj['description'];
      courseText.className = 'text-medium linkCourse';
      courseContainer.appendChild(courseText);
      return (courseContainer);
    },
    addProgressCategory: function(cat, areas) {
      var categoryRow = this.addProgressCategoryRow(cat, areas);
      var areaContainer = categoryRow.getElementsByClassName('category_areas')[0];
      areas.forEach(function(area) {
        var name = area[0];
        var url = DCS.common.searchUrlForText(name);

        var areaDetail = area[1];
        areaDetail['completion'] = parseInt(areaDetail['completion']*100);
        areaDetail['name'] = name;
        url = url + '&ud=0';
        this.buildProgressCard(areaDetail, url, areaContainer);
      }, this);
    },
    categoryUnitRequirement: function(cat, areas) {
      areas = _.filter(areas, function(area) { return area[0] != 'Domestic Diversity'; }); // prevent double counting; todo standardize
      var areaMinimums = _.map(areas, function(a) { return a[1]['min']; });
      var areaMinimumTotal = _.reduce(areaMinimums, function(a, b) { return a + b }, 0);
      var catMinimum = window.CATEGORY_MINIMUMS[cat];
      if(areaMinimumTotal < catMinimum) {
        var areaUnits = _.map(areas, function(a) { return a[1]['units']; });
        var areaUnitTotal = _.reduce(areaUnits, function(a, b) { return a + b }, 0);
        if(areaUnitTotal >= catMinimum) {
          areaUnitTotal = catMinimum;
        }
        return ', ' + areaUnitTotal + ' / ' + catMinimum + ' units';
      }
      return '';
    },
    addProgressCategoryRow: function(cat, areas) {
      var catTitle = document.createElement('p');
      var catUnitRequirement = this.categoryUnitRequirement(cat, areas);
      var numCompletedAreas = _.filter(areas, function(area) { return area[1]['completion'] >= 1; }).length ;
      catTitle.className = 'category_title';
      catTitle.innerText = cat + ': ' + numCompletedAreas + ' / ' + areas.length + ' areas' + catUnitRequirement;

      var catRow = document.createElement('div');
      catRow.className = 'category_row area_container';
      catRow.appendChild(catTitle);

      var catAreas = document.createElement('div');
      catAreas.className = 'category_areas';
      catAreas.id = cat.toLowerCase().split(' ').join('_');
      catRow.appendChild(catAreas);

      document.getElementById('progress_card').appendChild(catRow);
      return catRow;
    },
    showMajorProgress: function () {
      var categoryRow = document.getElementById('major_row');
      for (var key in window.MAJOR_PROGRESS){
        var major = window.USER_META['majors'].filter(function(major_option) {
          return major_option['id'] == key;
        })[0];
        var majorProgress = window.MAJOR_PROGRESS[key];
        majorProgress['name'] = major['name'];
        majorProgress['completion'] = parseInt(majorProgress['completion'] * 100);
        this.buildProgressCard(majorProgress, '', categoryRow);
      }
    },
    showGeProgress: function() {
      var geAreasByCat = _.groupBy(window.GE_PROGRESS, function(area) {
        return area[1]['category'];
      });
      var sortedGeAreasByCat = _.sortBy(_.pairs(geAreasByCat), function(areasByCat){
        return DCS.common.GE_CATEGORY_ORDER.indexOf(areasByCat[0]);
      });

      sortedGeAreasByCat.forEach(function(areasByCat) {
        var cat = areasByCat[0];
        var areas = areasByCat[1];
        this.addProgressCategory(cat, areas);
      }, this);
    },
    addDetailToProgressCard: function(areaName, progressCard) {
      var viewBtn = document.createElement('button');
      var areaDetail = _.find(window.GE_PROGRESS, function(area) { return area[0] == areaName; });
      if(!areaDetail) {
        return;
      }
      var courses = areaDetail[1]['courses'];
      if(courses.length == 0) {
        var spacer = document.createElement('div');
        spacer.className = 'area_card_spacer';
        progressCard.appendChild(spacer);
        return;
      }
      viewBtn.addEventListener("click", function() {
        DCS.profile.loadSpecificClasses(this, courses);
      }, false);
      var btnText = document.createElement('p');
      btnText.textContent = 'Details';
      viewBtn.appendChild(btnText);
      viewBtn.className = 'viewBtn';
      progressCard.appendChild(viewBtn);
    },
    buildProgressCard: function(area, url, areaContainer) {
      var chartOptions = {
          segmentShowStroke : true,
          segmentStrokeColor : "#fff",
          segmentStrokeWidth : 2,
          percentageInnerCutout : 50, // This is 0 for Pie charts
          animationSteps : 100,
          animationEasing : "easeOutBounce",
          animateRotate : false,
          maintainAspectRatio: true,
          responsive: true,
          legendTemplate : "<ul class=\"<%=area['name'].toLowerCase()%>-legend\"><% for (var i=0; i<segments.length; i++){%><li><span style=\"background-color:<%=segments[i].fillColor%>\"></span><%if(segments[i].value){%><%=segments[i].value segments[i].label%><%}%></li><%}%></ul>",
          legend: {
              display: false
            },
            animation: false
      }
      var data = [
          {
              value: area['units'],
              color:"#389897",
              highlight: "#469393",
              label: "Units finished"
          }
      ];
      var unitsLeft = area['min'] - area['units'];
      if (unitsLeft > 0) {
          data.push({
              value: unitsLeft,
              color: "#7dd2d0",
              highlight: "#A4DFDE",
              label: "Units left"
          });
      }

      var id = area['name'].replace(/[^A-Za-z]/g, '');
      var area_card = document.createElement('div');
      area_card.className = 'area_card';

      var card_html =  "<canvas id = "+ id + "></canvas>";
      card_html += "<div class = 'data_section'>";
      if(url || url !== '') {
        card_html += '<a href="' + url + '">';
      }
      card_html += "<p class = 'subjectCardTitle'>"+ area['name'] +"</p>";
      if(url) {
        card_html += "</a>";
      }
      if(area['min'] != 0) {
        if(area['completion'] == 100) {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #3FBF41'>You are "+ area['completion'] +"% done</p>";
        } else {
          card_html += "<p class = 'text-medium' id = "+ id +" style = 'color: #CC2543'>You are "+ area['completion'] +"% done</p>";
        }
      }
      else {
        card_html += "<p class = 'text-medium'>Major not yet supported. Stay tuned!</p>";
      }
      card_html += "</div>";
      area_card.innerHTML = card_html;
      this.addDetailToProgressCard(area['name'], area_card.getElementsByClassName('data_section')[0]);
      $(areaContainer).append(area_card);

      var ctx = $("#" + id).get(0).getContext("2d");
      var dataToChart = {};
      dataToChart['labels'] = [];
      dataToChart['datasets'] = [
        {
          data: [],
          backgroundColor: [],
          hoverBackgroundColor: []
        }
      ];
      for (var i = 0; i < data.length; i++) {
        dataToChart['labels'].push(data[i]['label']);
        dataToChart['datasets'][0]['data'].push(data[i]['value']);
        dataToChart['datasets'][0]['backgroundColor'].push(data[i]['color']);
        dataToChart['datasets'][0]['hoverBackgroundColor'].push(data[i]['highlight']);
      }
      var myDoughnutChart = new Chart(ctx, {
          type: 'doughnut',
          data: dataToChart,
          options: chartOptions
      });
    },
    _init: function() {
      this.testReact();
      this.showMajorProgress();
      this.showGeProgress();
    }
}

