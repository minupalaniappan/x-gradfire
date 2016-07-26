export function deleteAnswer (obj, id) {
	obj.forEach(answer => {
		if (answer['id'] === id)
			obj.splice(obj.indexOf(answer), 1);
	});
	return (obj);
}

export function voteAnswer (obj, id) {
	obj.forEach(answer => {
		if (answer['id'] === id)
			answer['votes']++;
	});
	return (obj);
}