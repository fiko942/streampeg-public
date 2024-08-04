import request from "./request"

export default function setApiActiveState(id, state) {
    return new Promise((resolve, reject) => {
        request('/api/set-active', 'POST', { state, id })
        .then((data) => resolve())
        .catch(err => reject(err.message || err))
    })
}