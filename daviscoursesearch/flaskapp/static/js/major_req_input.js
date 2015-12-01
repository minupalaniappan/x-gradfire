var requirement_group_template = document.getElementById('group_template');
var requirement_course_template = document.getElementById('course_template');
var requirements_node = document.getElementById('requirements');
var AND_REL = 0;
var OR_REL = 1;

function nodeFromTemplate(template) {
  var node = template.cloneNode(true);
  node.style.display = 'block';
  var remove_self_ele = node.getElementsByClassName('remove_self')[0];
  remove_self_ele.addEventListener('click', function(e) {
    node.remove();
    pushRequirements();
  });
  return node;
}

function setupGroupRelToggleListeners(group_ele) {
  var relationships = group_ele.getElementsByClassName('rel');

  function addToggleListener(ele, complement) {
    ele.addEventListener('click', function(e) {
      if(ele.className.indexOf('rel_on') != -1) {
        ele.className = 'rel rel_on';
        complement.className = 'rel rel_off';
      }
      else if (complement.className.indexOf('rel_on') != -1) {
        ele.className = 'rel rel_on';
        complement.className = 'rel rel_off';
      }
    });
  }
  addToggleListener(relationships[AND_REL], relationships[OR_REL]);
  addToggleListener(relationships[OR_REL], relationships[AND_REL]);
}

function initializeGroupNode() {
  var group_ele = nodeFromTemplate(requirement_group_template);
  var group_children = group_ele.getElementsByClassName('children_contents')[0];

  var add_course_ele = group_ele.getElementsByClassName('add_course')[0];
  add_course_ele.addEventListener('click', function(e) {
    group_children.appendChild(nodeFromTemplate(requirement_course_template));
    pushRequirements();
  });

  var add_group_ele = group_ele.getElementsByClassName('add_group')[0];
  add_group_ele.addEventListener('click', function(e) {
    appendRequirementGroupToElement(group_children);
    pushRequirements();
  });
  setupGroupRelToggleListeners(group_ele);
  return group_ele;
}

function appendRequirementGroupToElement(ele) {
  var group_ele = initializeGroupNode();
  ele.appendChild(group_ele);
}

var add_root_req_ele = document.getElementById('add_root_req');
add_root_req_ele.addEventListener('click', function(e) {
  appendRequirementGroupToElement(requirements_node);
});

function requirementsObjectFromNode(req_node) {
  if(req_node.className.indexOf('course') != -1) {
    var subject_select = req_node.getElementsByClassName('subject_selection')[0];
    var number_input = req_node.getElementsByClassName('number_input')[0];
    return {
      subject: subject_select.value,
      number: number_input.value
    };
  }
  else {
    var name = req_node.getElementsByClassName('group_name')[0].value;
    var rel = req_node.getElementsByClassName('rel_on')[0].textContent;
    var min_courses = req_node.getElementsByClassName('min_courses')[0].value;
    var min_units = req_node.getElementsByClassName('min_units')[0].value;
    var max_units = req_node.getElementsByClassName('max_units')[0].value;

    var children_container = req_node.getElementsByClassName('children_contents')[0];
    var children = [];
    for(var i = 0; i < children_container.childNodes.length; i++) {
      var child = children_container.childNodes[i];
      if(child.nodeType == Node.ELEMENT_NODE) {
        children.push(requirementsObjectFromNode(child));
      }
    }

    return {
      name: name,
      rel: rel,
      min_courses: min_courses,
      min_units: min_units,
      max_units: max_units,
      children: children
    };
  }
}

function addRequirementNodeFromObject(parent_node, req_obj) {
  if('children' in req_obj) {
    // req_obj is a group
    var group_node = initializeGroupNode();
    group_node.getElementsByClassName('group_name')[0].value = req_obj.name;
    if(req_obj.rel == 'OR') {
      var group_rels = group_node.getElementsByClassName('rel');
      group_rels[AND_REL].className = 'rel rel_off';
      group_rels[OR_REL].className = 'rel rel_on';
    }

    group_node.getElementsByClassName('min_courses')[0].value = req_obj.min_courses;
    group_node.getElementsByClassName('min_units')[0].value = req_obj.min_units;
    group_node.getElementsByClassName('max_units')[0].value = req_obj.max_units;

    var group_children = group_node.getElementsByClassName('children_contents')[0];
    for(var i = 0; i < req_obj.children.length; i++) {
      var child = req_obj.children[i];
      addRequirementNodeFromObject(group_children, child);
    }
    parent_node.appendChild(group_node);
  }
  else {
    // req_obj is a course
    var course_node = nodeFromTemplate(requirement_course_template);
    var subject_select = course_node.getElementsByClassName('subject_selection')[0];
    subject_select.value = req_obj.subject;

    var number_input = course_node.getElementsByClassName('number_input')[0];
    number_input.value = req_obj.number;
    parent_node.appendChild(course_node);
  }
}

function pushRequirements() {
  var requirements = {
    name: '',
    rel: 'AND',
    children: [],
    min_units: '',
    max_units: '',
    min_courses: ''
  }
  var req_groups = requirements_node.childNodes; // Top level children are all groups

  for(var i = 0; i < req_groups.length; i++) {
    var group_node = req_groups[i];
    if(group_node.nodeType == 1 && group_node.className.indexOf('group') != -1) {
      requirements.children.push(requirementsObjectFromNode(group_node));
    }
  }

  var req_json_field = document.getElementById('major_req_json');
  req_json_field.value = JSON.stringify(requirements);

  var formData = new FormData(update_major_form);
  var xhr = new XMLHttpRequest();
  var major_update_btn = document.getElementById('update_major');
  major_update_btn.disabled = true;

  xhr.onreadystatechange = function() {
    if (xhr.readyState == XMLHttpRequest.DONE) {
      major_update_btn.disabled = false;
      if(xhr.status == 200) {
        pull_requirements();
      }
    }
  };
  xhr.open('POST', 'api/store_major_reqs');
  xhr.send(formData);
}
var update_major_form = document.getElementById('update_major_form');
update_major_form.addEventListener('submit', function(e) {
  e.preventDefault();
  pushRequirements()
});

function update_requirements_from_json(req_json) {
  // Reset req view
  for(var i = 0; i < requirements.children.length; i++) {
    var child = requirements.children[i];
    if(child.nodeType == 1 && child.className.indexOf('group') != -1) {
      requirements.children[i--].remove();
    }
  }

  var reqs = JSON.parse(req_json);
  var requirement_root = requirements
  for(var i = 0; i < reqs.children.length; i++) {
    var child = reqs.children[i];
    addRequirementNodeFromObject(requirements, child);
  }
}

function pull_requirements() {
  var xhr = new XMLHttpRequest();
  xhr.onreadystatechange = function() {
    if (xhr.readyState == XMLHttpRequest.DONE) {
      var major_update_btn = document.getElementById('update_major');
      if(xhr.status == 200) {
        update_requirements_from_json(xhr.responseText);
        major_update_btn.disabled = false;
      }
      else {
        major_update_btn.disabled = true;
      }
    }
  };
  xhr.open('GET', 'api/major_reqs_by_id?major_id=' + major_dropdown.value);
  xhr.send(null);
}

var major_dropdown = document.getElementById('select_major');
major_dropdown.addEventListener('change', pull_requirements);