export function addItem (arr, obj) {
	if (!arr)
		arr = [];
	arr.push(obj);
	return (arr);
}

export function deleteAnswer (obj, id) {
	obj.forEach(answer => {
		if (answer['id'] === id) {
			answer['deleted'] = true;
			obj.splice(obj.indexOf(answer), 1);
		}
	});
	return (obj);
}

export function voteAnswer (obj, id) {
	obj.forEach(answer => {
		if (answer['id'] === id) {
			answer['votes']++;
			answer['user_voted'] = true;
		}
	});
	return (obj);
}

export function removeCoursesFromTerm (terms, ge) {
	var dupeterms = JSON.parse(JSON.stringify(terms));
	if (ge === 'All')
		return (dupeterms);
	dupeterms.forEach(term => {
		term[1].forEach(course => {
			var flag = false;
			if (course['ge_areas'].indexOf(ge) !== -1)
				flag = true;
			if (flag)
				term[1].splice(term[1].indexOf(course), 1);
		});
	});
	return (dupeterms);
}

export function mapElementTextToState (type, state, state2) {
    switch (type) {
      case 'reply':
        if (state)
          return 'Replied';
        else if (state2)
          return 'Close';
        else
          return 'Reply';
        break;
      case 'userVoted':
        if (state)
          return 'Voted';
        return 'Vote';
        break;
      case 'isSkipped':
        if (state)
          return 'Skipped';
        return 'Skip';
        break;
      case 'prompt':
        if (state)
          return 'Close';
        return 'Ask';
      case 'advice':
      	if (state)
      		return 'Close'
      	else if (state && state2)
      		return 'Advice sent!'
      	else
      		return 'Give advice'
      default:
        break;
    }
}