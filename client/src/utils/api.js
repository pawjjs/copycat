export async function apiFetch(url, options = {}) {
    const token = localStorage.getItem('access_token')
    const request = new Request(url, options)
    if (token) {
        request.headers.set('Authorization', 'Bearer ' + token)
    }
    return fetch(request)
}