import config from "@/config";
import axios from 'axios'

export default function request(path, method='GET', data=undefined, onUploadProgressPercentage=undefined, headers={}) {
    return new Promise((resolve, reject) => {
        axios({
            method,
            url: `${config.api.base}${path}`,
            data,
            headers: {
                'X-Session': $cookies.get('session'),
                ...headers
            },
            onUploadProgress: event => {
                const { loaded, total } = event
                const progress = Math.round((loaded * 100) / total).toFixed(2)
                onUploadProgressPercentage && onUploadProgressPercentage(progress)
            },
            timeout: 1.8e+7
        }).then(({data}) => {
            if(data.error) {
                reject(data.msg)
            } else {
                resolve(data.data)
            }
        }).catch(err => reject(err.toString()))
    })
}