export function unpackQuestion (obj) {
	return (
		{
			answers: obj.answers,
			asker: obj.asker,
			deleted: obj.deleted,
			id: obj.id,
			number: obj.number,
			question: obj.question,
			role_desc: obj.role_desc,
			subject: obj.subject,
			term_month: obj.term_month,
			term_year: obj.term_year,
			timestamp: obj.timestamp,
			url: obj.url,
			userAnswered: obj.userAnswered,
			user_id: obj.user_id,
			user_voted: obj.user_voted,
			votable: obj.votable,
			votes: obj.votes
		}
	)
}

export function unpackAnswer (obj) {
	return (
		{
			answer: obj.answer,
			answerer: obj.answerer,
			deleted: obj.deleted,
			endorsements: obj.endorsements,
			id: obj.id,
			question_id: obj.question_id,
			role: obj.role,
			role_desc: obj.role_desc,
			timestamp: obj.timestamp,
			url: obj.url,
			user_id: obj.user_id,
			user_voted: obj.user_voted,
			votes: obj.votes,
			major: 'Design'
		}
	)

}

export function unpackSingleAnswer (obj) {
	return (
		{
			answer: obj.answers,
			answerer: obj.asker,
			deleted: obj.deleted,
			endorsements: obj.endorsements,
			id: obj.id,
			number: obj.number,
			question: obj.question,
			question_id: obj.question_id,
			role: obj.role,
			role_desc: obj.role_desc,
			subject: obj.subject,
			timestamp: obj.timestamp,
			url: obj.url,
			user_id: obj.user_id,
			user_voted: obj.user_voted,
			votable: obj.votable,
			votes: obj.votes
		}
	)
}