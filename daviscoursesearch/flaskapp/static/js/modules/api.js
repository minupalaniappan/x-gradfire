import * as common from 'common';
import "../../../../../node_modules/whatwg-fetch/fetch";

class ApiQuestions {
    unansweredByUser(page=1, sort='recent', callback) {
        var params = {
            page: page,
            sort: sort
        }
        fetch(common.API.userUnansweredQuestions + '?' + $.param(params), {credentials: 'same-origin'}).then(
            (resp) => resp.text().then(
                (text) => callback(JSON.parse(text))
            )
        );
    }
}

export let Questions = new ApiQuestions();