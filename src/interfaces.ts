import { AxiosRequestConfig } from 'axios';

export namespace httpConfig {
    export interface ExtendedAxiosRequestConfig extends AxiosRequestConfig {
        useQs?: boolean;
    }
}
