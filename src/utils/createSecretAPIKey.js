import req from '@/utils/request'

export default function createSecretAPIKey() {
    return new Promise((resolve, reject) => {
        const label = window.prompt('Label of api')
        if(label) {
            req('/api/create', 'POST', { label })
            .then((data) => {
                console.log(data)
            })
            .catch(err => reject(err.message || err))
        } else {
            reject('Aksi dibatalkan')
        }
    })
}