import config from "@/config";
import axios from 'axios'

export default function request(path, method='GET', data=undefined) {
    return new Promise((resolve, reject) => {
        axios({
            method,
            url: `${config.api.base}${path}`,
            data,
            headers: {
                'X-Session': $cookies.get('session')
            },
        }).then(({data}) => {
            if(data.error) {
                reject(data.msg)
            } else {
                resolve(data.data)
            }
        }).catch(err => reject(err.toString()))
    })
}