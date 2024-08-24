import qs from 'qs';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'axios-cookiejar-support';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

import { defaultUserAgent } from './constant';
import { httpConfig } from './interfaces';
import * as AxiosLogger from 'axios-logger';

class Base {
    public client: AxiosInstance;
    private readonly cookieJar: CookieJar;

    constructor(baseURL: string, config?: AxiosRequestConfig) {
        if (config?.headers && typeof config.headers == 'object') {
            if(!('User-Agent' in config.headers)) {
                config.headers['User-Agent'] = defaultUserAgent;
            }
        }
        this.cookieJar = new CookieJar();
        this.client = wrapper(axios.create({
            baseURL: baseURL,
            jar: this.cookieJar,
            withCredentials: true,
            headers: {
                'User-Agent': defaultUserAgent,
                ...config?.headers,
            },
            ...config,
        }));
        this.client.interceptors.request.use(AxiosLogger.requestLogger);
        this.client.interceptors.response.use(AxiosLogger.responseLogger);
    }

    async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
        const response: AxiosResponse<T> = await this.client.get(url, config);
        return response.data;
    }

    async post<T>(url: string, data?: any, config?: httpConfig.ExtendedAxiosRequestConfig): Promise<T> {
        let processedData = data;
        const axiosConfig: AxiosRequestConfig = { ...config };

        if (config?.useQs) {
            processedData = qs.stringify(data);
            axiosConfig.headers = {
                ...axiosConfig.headers,
                'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            }
        }

        const response: AxiosResponse<T> = await this.client.post(url, processedData, config);
        return response.data;
    }
}

export default Base;
