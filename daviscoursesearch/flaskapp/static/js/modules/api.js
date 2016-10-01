import * as common from 'common';
import "../../../../../node_modules/whatwg-fetch/fetch";

const fetchWithParams = function(baseUrl, params, callback) {
    fetch(baseUrl + '?' + $.param(params), {credentials: 'same-origin'})
        .then(
            (resp) => resp.text().then(
                (text) => callback(JSON.parse(text))
            )
        )
}

class ApiQuestions {
    unansweredByUser(page=1, sort='recent', callback) {
        var params = {
            page: page,
            sort: sort
        }
        fetchWithParams(common.API.userUnansweredQuestions, params, callback)
    }

    askedByUser(callback) {
        /*

        */
        fetchWithParams(common.API.userQuestions, {}, callback)
    }

    answeredByUser(callback) {
        fetchWithParams(common.API.userAnswers, {}, callback)
    }

    savedQuestions(callback) {
        fetchWithParams(common.API.userSavedQuestions, {}, callback)
    }

    forCourse(subject, number, page=1, sort='recent', callback) {
        let url = common.API.courseQuestions(subject, number)
        fetchWithParams(url, {page: page, sort: sort}, callback)
    }

    relevantAnswers(page=1, sort='recent', callback) {
        var params = {
            page: page,
            sort: sort
        }
        fetchWithParams(common.API.userRelevantAnswers, params, callback)
    }
}

const DEFAULT_COURSE_SORT = 'term'
const _zipQuestions = function(callback, courses) {
    const questionsUnzipped = courses.map((course) => course['questions'])
    const questionsZipped = [].concat(...questionsUnzipped)
    callback(questionsZipped)
}

class ApiCourses {
    savedCourses(sort=DEFAULT_COURSE_SORT, callback) {
        fetchWithParams(common.API.userSavedCourses, {sort: sort}, callback);
    }


    savedCoursesWithQuestions(page=1, sort=DEFAULT_COURSE_SORT, callback) {
        fetchWithParams(common.API.userSavedCourses, {with_questions: 1, page: page, sort: sort},
            _zipQuestions.bind(null, callback));
    }

    completedCourses(term='all', sort=DEFAULT_COURSE_SORT, callback) {
        fetchWithParams(common.API.userCompletedCourses, {sort: sort}, callback)
    }
}

const DEFAULT_ADVICE_SORT = 'time'
class ApiAdvice {
    userSavedAdvice(sort='time', callback) {
        fetchWithParams(common.API.userSavedAdvice, {sort: sort}, callback)
    }
}
export let Questions = new ApiQuestions();
export let Courses = new ApiCourses();
