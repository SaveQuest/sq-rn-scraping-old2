import Base from "../../http";
import {httpConfig} from "../../interfaces";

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

        if (initTimeMatch.length < 1 || decInitTimeMatch.length < 1) {
          throw new Error('Failed to get initTime');
        }
        const initTime = initTimeMatch[1]?.trim();
        const decInitTime = decInitTimeMatch[1]?.trim();
        return {initTime, decInitTime} as any;
    }

}
