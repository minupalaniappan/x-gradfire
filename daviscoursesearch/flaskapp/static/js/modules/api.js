import * as common from 'common';
import "../../../../../node_modules/whatwg-fetch/fetch";

const Endpoints = {
    addAdvice: '/api/add_advice',
    adviceForCourse: (subject, number) => `/api/course/${subject}/${number}/advice`,
    adviceForSavedCourses: '/api/user/courses/saved/advice',
    adviceGivenByUser: '/api/user/advice',
    notificationsForUser: '/api/user/notifications',
    discoverCourses: (discoveryType) => `/api/user/discover/courses/${discoveryType}`
}

const fetchWithParams = function(baseUrl, params, callback) {
    fetch(baseUrl + '?' + $.param(params), {credentials: 'same-origin'})
        .then(
            (resp) => resp.text().then(
                (text) => callback(JSON.parse(text))
            )
        )
}

const postWithData = function(baseUrl, data, callback) {
    let formData = new FormData();
    for(key in data) {
        formData.append(key, data[key])
    }

    fetch(baseUrl, {method: 'POST', body: formData, credentials: 'same-origin'})
        .then(
            (resp) => resp.json().then(
                (json) => callback(json)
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
    addAdvice(advice, subject, number, title, callback) {
        let data = {
            advice: advice,
            subject: subject,
            number: number,
            title: title
        }
        postWithData(Endpoints.addAdvice, data, callback)
    }

    saved(sort='time', callback) {
        fetchWithParams(common.API.userSavedAdvice, {sort: sort}, callback)
    }

    givenByUser(sort='time', callback) {
        fetchWithParams(Endpoints.adviceGivenByUser, {sort: sort}, callback)
    }

    forSavedCourses(sort='time', callback) {
        fetchWithParams(Endpoints.adviceForSavedCourses, {sort: sort}, callback)
    }

    forCourse(sort='time', subject, number, callback) {
        console.log(callback);
        fetchWithParams(Endpoints.adviceForCourse(subject, number), {sort: sort}, callback)
    }
}

DISCOVERY_TYPES = ['major', 'ge', 'random']
class ApiUser {
    notifications(callback, page=1) {
        fetchWithParams(Endpoints.notificationsForUser, {page: page}, callback)
    }

    discoveriesForType(discoveryType, callback, page=1) {
        console.log(discoveryType);
        fetchWithParams(Endpoints.discoverCourses(discoveryType), {page: page}, callback)
    }
}
export let Questions = new ApiQuestions();
export let Courses = new ApiCourses();
export let Advice = new ApiAdvice();
export let User = new ApiUser();
