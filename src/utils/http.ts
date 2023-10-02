import axios from 'axios'
import { useToast } from 'vue-toastification'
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
    if (response.data.meta)
      return response.data
    return response.data.data
  },
  (error) => {
    const { data, status } = error.response
    const toast = useToast()
    if (status === 422) {
      // eslint-disable-next-line no-unreachable-loop
      for (const errorsKey in data.errors) {
        toast.error(data.errors[errorsKey])
        break
      }
    }
    else if (status === 400) {
      toast.warning(data.message)
      // window.location.href = '/404'
    }
    return Promise.reject(error.response)
  },
)

export default http
