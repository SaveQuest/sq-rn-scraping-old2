import Base from "@/http";
import {httpConfig} from "@/interfaces";

export default class KBPayRestAPI extends Base {
    constructor() {
        super('https://m.kbcard.com', {
        });
    }

    async postRequestTransKey<T>(data: any, config?: httpConfig.ExtendedAxiosRequestConfig): Promise<T> {
        return super.post('/CMN/transkeyServlet', data, config);
    }

    async getRequestTransKey<T>(config?: httpConfig.ExtendedAxiosRequestConfig): Promise<T> {
        return super.get('/CMN/transkeyServlet', config);
    }


    async getTransKeyPublicKey<T>(): Promise<T> {
        return this.postRequestTransKey({
            op: 'getPublicKey',
            TK_requestToken: '0'
        })
    }

    async getInitTime<T>(): Promise<T> {
        const pattern = /var initTime='(.*?)';/;
        const pattern2 = /var decInitTime='(.*?)';/;
        const response = await this.getRequestTransKey<string>({params: {op: 'getInitTime'}});
        const initTimeMatch = response.match(pattern) as RegExpMatchArray;
        const decInitTimeMatch = response.match(pattern2) as RegExpMatchArray;

        const initTime = initTimeMatch ? initTimeMatch[1].trim() : null;
        const decInitTime = decInitTimeMatch ? decInitTimeMatch[1].trim() : null;
        return {initTime, decInitTime} as any;
    }

}
