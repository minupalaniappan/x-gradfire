var add_root_req_ele = document.getElementById('add_root_req');
var requirement_group_template = document.getElementById('group_template');
var requirement_course_template = document.getElementById('course_template');

function nodeFromTemplate(template) {
  var node = template.cloneNode(true);
  node.style.display = 'block';
  var remove_self_ele = node.getElementsByClassName('remove_self')[0];
  remove_self_ele.addEventListener('click', function(e) {
    node.remove();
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
  addToggleListener(relationships[0], relationships[1]);
  addToggleListener(relationships[1], relationships[0]);
}


function appendRequirementGroupToElement(ele) {
  var group_ele = nodeFromTemplate(requirement_group_template);
  var group_children = group_ele.getElementsByClassName('children_contents')[0];

  var add_course_ele = group_ele.getElementsByClassName('add_course')[0];
  add_course_ele.addEventListener('click', function(e) {
    group_children.appendChild(nodeFromTemplate(requirement_course_template));
  });

  var add_group_ele = group_ele.getElementsByClassName('add_group')[0];
  add_group_ele.addEventListener('click', function(e) {
    appendRequirementGroupToElement(group_children);
  });
  setupGroupRelToggleListeners(group_ele);
  ele.appendChild(group_ele);
}

add_root_req_ele.addEventListener('click', function(e) {
  var requirements_ele = document.getElementById('requirements');
  appendRequirementGroupToElement(requirements_ele);
});
