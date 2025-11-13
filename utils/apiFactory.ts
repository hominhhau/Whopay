import { fetchClient } from '@/utils/request'
import type { FetchResponseType } from '@/types/baseResponse'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface CreateApiOptions {
  basePath?: string
  defaultHeaders?: Record<string, string>
}

interface RequestOptions {
  path?: string
  url?: string
  params?: unknown
  data?: unknown
  headers?: Record<string, string>
}

type ApiCall = <T = any>(pathOrOptions?: string | RequestOptions, options?: RequestOptions) => Promise<FetchResponseType>

function joinPath(base: string, path: string): string {
  if (!base) return path || ''
  if (!path) return base
  const baseHasSlash = base.endsWith('/')
  const pathHasSlash = path.startsWith('/')
  if (baseHasSlash && pathHasSlash) return base + path.slice(1)
  if (!baseHasSlash && !pathHasSlash) return `${base}/${path}`
  return base + path
}

export function createApi(options?: CreateApiOptions) {
  const basePath = options?.basePath ?? ''
  const defaultHeaders = options?.defaultHeaders ?? {}

  const call = async (
    method: HttpMethod,
    pathOrOptions?: string | RequestOptions,
    extraOptions?: RequestOptions
  ): Promise<FetchResponseType> => {
    const opts: RequestOptions =
      typeof pathOrOptions === 'string' ? { ...(extraOptions || {}), path: pathOrOptions } : (pathOrOptions || {})

    const finalUrl = opts.url ?? joinPath(basePath, opts.path || '')

    return await fetchClient({
      url: finalUrl,
      method,
      params: opts.params,
      data: opts.data,
      headers: { ...defaultHeaders, ...(opts.headers || {}) },
    })
  }

  const get: ApiCall = (pathOrOptions?, options?) => call('GET', pathOrOptions as any, options)
  const post: ApiCall = (pathOrOptions?, options?) => call('POST', pathOrOptions as any, options)
  const put: ApiCall = (pathOrOptions?, options?) => call('PUT', pathOrOptions as any, options)
  const patch: ApiCall = (pathOrOptions?, options?) => call('PATCH', pathOrOptions as any, options)
  const del: ApiCall = (pathOrOptions?, options?) => call('DELETE', pathOrOptions as any, options)

  const resource = (resourcePath: string) => {
    return {
      list: (params?: unknown) => get({ path: resourcePath, params }),
      detail: (id: string | number, params?: unknown) => get({ path: joinPath(resourcePath, String(id)), params }),
      create: (data?: unknown, params?: unknown) => post({ path: resourcePath, data, params }),
      update: (id: string | number, data?: unknown, params?: unknown) => put({ path: joinPath(resourcePath, String(id)), data, params }),
      remove: (id: string | number, params?: unknown) => del({ path: joinPath(resourcePath, String(id)), params }),
    }
  }

  return {
    request: call,
    get,
    post,
    put,
    patch,
    delete: del,
    resource,
    joinPath: (p: string) => joinPath(basePath, p),
  }
}

export type { CreateApiOptions, RequestOptions, HttpMethod }

export default createApi


