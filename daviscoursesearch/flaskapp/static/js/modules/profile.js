import * as common from 'common'

var initQuestionCards = function () {
      var questionSet = document.getElementsByClassName("questionCard");
      if(!questionSet.length) {
        document.getElementsByClassName("questionsAllAnswered")[0].style.display = "block";
      }
      for (var i = 0; i < questionSet.length; i++) {
        var specQuestion = questionSet[i];
        specQuestion.getElementsByClassName("questionSend")[0].addEventListener("click", function () {
          submitQuestion(this);
        }, false);
      }
    };
var submitQuestion = function(q) {
      var qID = q.getAttribute("cardID");
      var arrOfElems = Array.prototype.slice.call(document.getElementsByClassName("questionCard"));
      var inputText = arrOfElems.filter(function (ele) {
        return (ele.getAttribute("cardID") === qID);
      })[0];
      var text = inputText.getElementsByClassName("questionResponseText")[0].value;
      var form_data = new FormData();
      form_data.append('question_id', parseInt(qID));
      form_data.append('answer', text);
      form_data.append('user_id', window.USER_META['id']);
      common.postFormData(common.API.addAnswer, form_data);
      $(inputText).remove();
      var currentCount = parseInt(document.getElementsByClassName("totalQuestions")[0].textContent);
      currentCount--;
      document.getElementsByClassName("totalQuestions")[0].textContent = currentCount + " unanswered questions";
      if (!currentCount) {
        document.getElementsByClassName("questionsAllAnswered")[0].style.display = "none";
      }
    };
var loadSpecificClasses = function (e, domcourse) {
      var currentDOMs = document.getElementsByClassName('rightSideDrawer');
      if(!currentDOMs.length) {
        createContainerToParent(e, domcourse);
      } else {
        if(currentDOMs[0].id !== e.id) {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
          createContainerToParent(e, domcourse);
        }
        else {
          for (var i = 0; i < currentDOMs.length; i++) {
            $(currentDOMs[i]).remove();
          }
        }
      }
    };
var createContainerToParent = function (e, domcourse) {
      var drawer = document.createElement('div');
      var parent = e.parentNode.parentNode;
      drawer.className = 'rightSideDrawer';
      drawer.id = e.id;
      for (var i = 0; i < domcourse.length; i++) {
        var courseObj = appendCourseToParent(domcourse[i]);
        drawer.appendChild(courseObj);
      }
      parent.appendChild(drawer);
    };
var appendCourseToParent = function (courseObj) {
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
    };
var addProgressCategory = function(cat, areas) {
      var categoryRow = addProgressCategoryRow(cat, areas);
      var areaContainer = categoryRow.getElementsByClassName('category_areas')[0];
      areas.forEach(function(area) {
        var name = area[0];
        var url = common.searchUrlForText(name);

        var areaDetail = area[1];
        areaDetail['completion'] = parseInt(areaDetail['completion']*100);
        areaDetail['name'] = name;
        url = url + '&ud=0';
        buildProgressCard(areaDetail, url, areaContainer);
      }, this);
    };
var categoryUnitRequirement = function(cat, areas) {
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
    };
var addProgressCategoryRow = function(cat, areas) {
      var catTitle = document.createElement('p');
      var catUnitRequirement = categoryUnitRequirement(cat, areas);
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
    };
var showMajorProgress = function () {
      var categoryRow = document.getElementById('major_row');
      for (key in window.MAJOR_PROGRESS){
        var major = window.USER_META['majors'].filter(function(major_option) {
          return major_option['id'] == key;
        })[0];
        var majorProgress = window.MAJOR_PROGRESS[key];
        majorProgress['name'] = major['name'];
        majorProgress['completion'] = parseInt(majorProgress['completion'] * 100);
        buildProgressCard(majorProgress, '', categoryRow);
      }
    };
var showGeProgress = function() {
      var geAreasByCat = _.groupBy(window.GE_PROGRESS, function(area) {
        return area[1]['category'];
      });
      var sortedGeAreasByCat = _.sortBy(_.pairs(geAreasByCat), function(areasByCat){
        return common.GE_CATEGORY_ORDER.indexOf(areasByCat[0]);
      });

      sortedGeAreasByCat.forEach(function(areasByCat) {
        var cat = areasByCat[0];
        var areas = areasByCat[1];
        addProgressCategory(cat, areas);
      }, this);
};
var addDetailToProgressCard = function(areaName, progressCard) {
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
        loadSpecificClasses(this, courses);
      }, false);
      var btnText = document.createElement('p');
      btnText.textContent = 'Details';
      viewBtn.appendChild(btnText);
      viewBtn.className = 'viewBtn';
      progressCard.appendChild(viewBtn);
    };
var buildProgressCard = function(area, url, areaContainer) {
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
      addDetailToProgressCard(area['name'], area_card.getElementsByClassName('data_section')[0]);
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
    };

export var Progress = React.createClass({
  /* Required props
    title
    percentage
    query
    isMajor
  */
  render: function () {
    let percentageStyle = { //the width of the bar
      width: this.props.percentage + "%"
    };
    let majorDisplay = { //if this is a major, we can't show possible classes
      display: "none"
    };
    return (
      <div>
        <label>{this.props.category}</label>
        <span>{this.props.title}</span>
        <div className="progress-bar-wrapper">
            <div className="progress-bar" id="major1_progress" style={percentageStyle}>
                <span className="progress-percentage" id="major1_progress_percentage">{this.props.percentage}</span>
            </div>
        </div>
        <a href="{this.props.query}" style={(this.props.isMajor) ? majorDisplay : {}}>find classes</a>
      </div>
    )
  }
});

export var ProgressBody = React.createClass({
  render: function () {
    var totalElems = loadProgress();
    progressBody = (<div>{ totalElems }</div>)
    return(<div>{ progressBody }</div>);
  }
});

export function loadProgress() {
  var elems = [];
  for (key in window.MAJOR_PROGRESS){
    var major = window.USER_META['majors'].filter(function(major_option) {
      return major_option['id'] == key;
    })[0];
    elems.push(buildProgressCard(window.MAJOR_PROGRESS[key], 'major', major['name']));
  }
  for (var i = 0; i < window.GE_PROGRESS.length; i++) {
    elems.push(buildProgressCard(window.GE_PROGRESS[i], 'ge'));
  }
  return (elems);
}

export function buildProgressCard(card, type, name) {
  var props;
  if(type === 'major') { //build major card
    props = {
      title: name,
      percentage: card['completion'] * 100,
      query: '',
      isMajor: true,
      category: 'Major'
    }
  } else { //build ge card
    props = {
      title: card[0],
      percentage: card[1]['completion'] * 100,
      query: card['url'],
      isMajor: false,
      category: card[1]['category']
    }
  }
  var renderedProgress = <Progress {...props}/>;
  return (renderedProgress);
}

export function _init() {
  //initQuestionCards();
  //showMajorProgress();
  //showGeProgress();
  ReactDOM.render(<ProgressBody />, document.getElementsByClassName("progress-list")[0]);
}