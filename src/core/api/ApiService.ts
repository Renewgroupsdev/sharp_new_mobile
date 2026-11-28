import { AxiosRequestConfig } from 'axios';
import { apiClient } from './apiClient';

/** Extra options: params, headers, signal (for cancel), timeout... */
export type RequestOptions = Omit<AxiosRequestConfig, 'url' | 'method' | 'data'>;

/**
 * Every method returns the response body directly (typed with <T>)
 * and throws ApiError on failure.
 */
class ApiService {
  async get<T>(url: string, options?: RequestOptions): Promise<T> {
    const response = await apiClient.get<T>(url, options);
    return response.data;
  }

  async post<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    const response = await apiClient.post<T>(url, body, options);
    return response.data;
  }

  async put<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    const response = await apiClient.put<T>(url, body, options);
    return response.data;
  }

  async patch<T, B = unknown>(url: string, body?: B, options?: RequestOptions): Promise<T> {
    const response = await apiClient.patch<T>(url, body, options);
    return response.data;
  }

  async delete<T>(url: string, options?: RequestOptions): Promise<T> {
    const response = await apiClient.delete<T>(url, options);
    return response.data;
  }
}

/** One shared instance */
const Api = new ApiService();

export default Api;
