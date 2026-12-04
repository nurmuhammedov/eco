import type { AxiosError, AxiosInstance, AxiosProgressEvent, AxiosRequestConfig } from 'axios'
import type { ApiResponse, ResponseData } from '@/shared/types/api'

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

export type RequestParams = Record<string, string | number | boolean | null | undefined | object>

export type RequestHeaders = Record<string, string>

export type ProgressCallback = (progressEvent: AxiosProgressEvent) => void

/** Per-request switches the interceptors read (see create-axios-instance.ts) */
export type RequestOptions = Pick<AxiosRequestConfig, 'silentErrorStatuses'>

/**
 * `paginated` unwraps the envelope the list endpoints add on top of the usual
 * one; `blob` asks axios for the raw file. Everything else is `plain`.
 */
type ResponseShape = 'plain' | 'paginated' | 'blob'

interface ErrorBody {
  message?: string
  errors?: Record<string, string>
  data?: unknown
}

/**
 * The messages of a refused request, keyed by what was wrong. The backend sends
 * its validation messages in `data` (`{ message: 'Kerakli qatorlar to‘ldirilmadi',
 * data: { projectDocFileValid: '…' } }`); `errors` is kept for any that still use it.
 */
const fieldErrorsOf = (body?: ErrorBody): Record<string, string> => {
  if (body?.errors) return body.errors

  const data = body?.data
  const isFieldMessages =
    !!data &&
    typeof data === 'object' &&
    !Array.isArray(data) &&
    Object.values(data).every((value) => typeof value === 'string')

  return isFieldMessages ? (data as Record<string, string>) : {}
}

/**
 * One client per backend. They only differ in which axios instance they speak
 * through, so the request logic - method mapping, the envelope and the thrown
 * error shape - is written once here.
 */
export const createApiClient = (instance: AxiosInstance) => {
  async function request<TResult>(
    method: HttpMethod,
    url: string,
    payload?: RequestParams | object,
    headers?: RequestHeaders,
    onProgress?: ProgressCallback,
    shape: ResponseShape = 'plain',
    options?: RequestOptions
  ): Promise<ApiResponse<TResult>> {
    try {
      const config = {
        method,
        url: `/api/v1${url}`,
        headers,
        onUploadProgress: onProgress,
        ...(method === 'get' || method === 'delete'
          ? { params: payload as RequestParams }
          : { data: payload as object }),
        ...options,
      }

      if (shape === 'paginated') {
        const response = await instance.request<ApiResponse<TResult>>(config)

        return { success: true, status: response.status, data: response.data.data }
      }

      const response = await instance.request<TResult>(shape === 'blob' ? { ...config, responseType: 'blob' } : config)

      return { success: true, status: response.status, data: response.data }
    } catch (error) {
      const axiosError = error as AxiosError<ErrorBody>

      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw {
        data: null,
        success: false,
        status: axiosError.response?.status || 500,
        errors: fieldErrorsOf(axiosError.response?.data),
        message:
          axiosError.response?.data?.message ||
          axiosError.message ||
          'Serverda noma’lum xatolik yuz berdi. Xatolik haqida xabar bering!',
      }
    }
  }

  return {
    get: <T>(
      url: string,
      params?: RequestParams,
      headers?: RequestHeaders,
      onProgress?: ProgressCallback,
      options?: RequestOptions
    ) => request<T>('get', url, params, headers, onProgress, 'plain', options),

    getWithPagination: <T>(
      url: string,
      params?: RequestParams,
      headers?: RequestHeaders,
      onProgress?: ProgressCallback
    ) => request<ResponseData<T>>('get', url, params, headers, onProgress, 'paginated'),

    downloadFile: <T>(url: string, params?: RequestParams, headers?: RequestHeaders, onProgress?: ProgressCallback) =>
      request<T>('get', url, params, headers, onProgress, 'blob'),

    post: <T, B extends object = object>(
      url: string,
      body?: B,
      headers?: RequestHeaders,
      onProgress?: ProgressCallback,
      options?: RequestOptions
    ) => request<T>('post', url, body, headers, onProgress, 'plain', options),

    put: <T, B extends object = object>(
      url: string,
      body: B,
      headers?: RequestHeaders,
      onProgress?: ProgressCallback
    ) => request<T>('put', url, body, headers, onProgress),

    patch: <T, B extends object = object>(
      url: string,
      body: B,
      headers?: RequestHeaders,
      onProgress?: ProgressCallback
    ) => request<T>('patch', url, body, headers, onProgress),

    delete: <T>(url: string, params?: RequestParams, headers?: RequestHeaders) =>
      request<T>('delete', url, params, headers),
  }
}
