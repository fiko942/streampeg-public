import request from '@/utils/request'

/**
 * Retrieves a list of APIs from the server.
 *
 * @return {Promise<Array>} A promise that resolves to an array of API objects.
 * @throws {Error} If there is an error retrieving the API list.
 */
export default function getApiList() {
    return new Promise((resolve, reject) => {
        request('/api/list', 'GET')
            .then(data => {
                resolve(data.list)
            })
            .catch(err => reject(err.message || err))
    })
}