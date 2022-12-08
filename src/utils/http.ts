import axios from 'axios'
import { useToast } from 'vuestic-ui'
const hostname = window.location.hostname
const merchantId = hostname.split('.')[0]
// create an axios instance
const http = axios.create({
  baseURL: `/api/${merchantId}`, // url = base url + request url
  timeout: 50000, // request timeout
})

// response interceptor
http.interceptors.response.use(
  (response) => {
    return response.data.data
  },
  (error) => {
    const { data, status } = error.response
    const { init } = useToast()
    if (status === 422) {
      // eslint-disable-next-line no-unreachable-loop
      for (const errorsKey in data.errors) {
        init({ color: 'danger', message: data.errors[errorsKey] })
        break
      }
    }
    else if (status === 400) {
      init({ color: 'warning', message: data.message })
    }
    return Promise.reject(error.response)
  },
)

export default http
