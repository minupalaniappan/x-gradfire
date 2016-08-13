import * as common from 'common'

export function deleteItem (items, id) {
	items = items.filter(item => {
		item['deleted'] = true;
		return (item['id'] !== id)
	});
	return (items);
}

export function fetchAnswerById (answers, id) {
	answers.forEach(answer => {
		if (answer['id'] === id)
			return (answer);
	});
}

export function voteAnswer (user, obj, id) {
	obj.forEach(answer => {
		if (answer['id'] === id) {
			answer['votes']++;
			answer['user_voted'] = true;
			if (user['role'] !== 'student')
				answer['endorsements'].push(user['name']);
		}
	});
	return (obj);
}


export function constructQuestion (user, response, course, id) {
	return (
		{
			answers: [],
			asker: user.name,
			deleted: false,
			id: id,
			number: course.number,
			question: response,
			role_desc: user.role_desc,
			subject: course.subject,
			term_month: course.term_month,
			term_year: course.term_year,
			timestamp: common.prettyDateAndTime(),
			url: "",
			userAnswered: false,
			user_id: user.id,
			user_voted: false,
			votable: true,
			votes: 0,
			is_owner: true
		}
	)
}

export function constructAnswer (user, response, course, id, questionid) {
	return (
		{
			answer: response,
			answerer: user.name,
			deleted: false,
			endorsements: [],
			id: id,
			question_id: questionid,
			role: user.role,
			role_desc: user.role_desc,
			timestamp: common.prettyDateAndTime(),
			url: "",
			user_id: user.id,
			user_voted: false,
			votes: 0,
			major: 'Design',
			is_owner: true
		}
	)
}




export function addItem (arr, obj) {
	if (!Array.isArray(arr))
		arr = [];
	arr.push(obj);
	return (arr);
}

export function removeCoursesFromTerm (terms, ge) {
	var dupeterms = JSON.parse(JSON.stringify(terms));
	if (ge === 'All')
		return (dupeterms);
	dupeterms.forEach(term => {
		term[1] = term[1].filter(course => {
			return (course['ge_areas'].indexOf(ge) !== -1);
		});
	});

	dupeterms = dupeterms.filter(term => {
		return (term[1].length);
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

export function mapClassesForScheduleModal (action) {
	switch (action) {
		case 'add':
			return ('btn btn-small action btn-primary');
			break;
		case 'delete':
			return ('btn btn-small action btn-delete');
			break;
		case 'swap':
			return ('btn btn-small action btn-gray');
			break;
		default:
			return;
			break;
	}
}

export function fetchTerm (key, terms) {
	var termToReturn;
	terms.forEach(term => {
		if (key == term['term']) {
			termToReturn = term['days'];
			termToReturn.forEach(day => {
				if (!day['meetings'].length)
					termToReturn.splice(termToReturn.indexOf(day), 1);
			})
		}
	});
	return (termToReturn);
}

export function deleteMeeting (crn, term) {
	term.forEach(day => {
		var meetings = day['meetings'];
		meetings.forEach(meeting => {
			if (crn === meeting['id'])
				meetings.splice(meetings.indexOf(meeting), 1);
		});
		if (!meetings.length)
			term.splice(term.indexOf(day), 1);
	});
}

export function fetchIdForSectionBody (course, addedcourses) {
	var courses = _.flatten(addedcourses);
	var courseMetaData = {
		subject: course['subject'],
		number: course['number'],
		term_month: course['term_month'],
		term_year: course['term_year']
	}

	if (_.findWhere(courses, courseMetaData))
		return (_.findWhere(courses, courseMetaData)['id']);
	else
		return (null);
}

export function filterSections (sections, name) {
	sections = sections.filter(section => {
		return (name === section['instructor'])
	});

	return (sections);
}

export function sortSections (sections, sortby) {
	sections = _.sortBy(sections, section => {
		switch (sortby) {
			case 'seats':
				return (section['available_seats']);
				break;
			case 'crn':
				return (parseInt(section['crn']));
				break;
			default:
				break;
		}
	});

	return (sections);
}


export function filterQA (content, filterby) {
	if (filterby === 'all')
		return (content);
	content = content.filter(item => {
		return (item['subject'] === filterby);
	});

	return (content);
}

export function sortQA (content, filterby) {
	content = _.sortBy(content, item => {
		switch (filterby) {
			case 'recent':
				return (item['timestamp']);
				break;
			case 'votes':
				return (item['votes']);
				break;
			case 'answers':
				return (item['id']);
				break;
			default:
				break;
		}
	});

	return (content);
}

export function fetchCourses (content) {
	return (_.uniq(_.pluck(content, 'subject')))
}

export function fetchInstructorsForGradeDistribution (grades) {
	return (_.uniq(_.pluck(grades, 'instructor')));
}

export function fetchTerms (grades, ins) {
	var instructorTerms = _.where(grades, {instructor : ins});
	var results = _.map(instructorTerms, term => {
	    return _.pick(term, 'term_month', 'term_year');
	});

	return (results);
}

export function findGradeDistributionData (grades, ins, term, year) {
	var key = {
		instructor: ins,
		term_month: parseInt(term),
		term_year: parseInt(year)
	}
	return(_.findWhere(grades, key));
}


