window.onerror = function(message, url, lineno, colno) {
    var formData = new FormData();
    formData.append('message', message);
    formData.append('url', url);
    formData.append('linecol', lineno + ':' + colno);
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/log_error');
    xhr.send(formData);
}