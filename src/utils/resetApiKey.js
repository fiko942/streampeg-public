import req from '@/utils/request'

export default function resetApiKey(id) {
    return new Promise((resolve, reject) => {
        req('/api/reset', 'POST', { id })
        .then(data => {
            resolve()
        })
        .catch(err => reject(err.message || err))
    })
}