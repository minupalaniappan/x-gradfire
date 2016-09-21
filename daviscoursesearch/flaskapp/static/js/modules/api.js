import * as common from 'common';
import "../../../../../node_modules/whatwg-fetch/fetch";

const callbackOnPromiseSuccess = function(promise, callback) {
    promise.then(
        (resp) => resp.text().then(
            (text) => callback(JSON.parse(text))
        )
    );
};

class ApiQuestions {
    unansweredByUser(page=1, sort='recent', callback) {
        var params = {
            page: page,
            sort: sort
        }
        var promise = fetch(common.API.userUnansweredQuestions + '?' + $.param(params), {credentials: 'same-origin'})
        callbackOnPromiseSuccess(promise, callback)
    }

    askedByUser(callback) {
        var promise = fetch(common.API.userQuestions, {credentials: 'same-origin'})
        callbackOnPromiseSuccess(promise, callback)
    }

    answeredByUser(callback) {
        var promise = fetch(common.API.userAnswers, {credentials: 'same-origin'})
        callbackOnPromiseSuccess(promise, callback)
    }
}


export let Questions = new ApiQuestions();