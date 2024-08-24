import CardIssuerClient from "@/issuer/interfaces";
import KBPayRestAPI from "@/issuer/kbpay/http";
import { KBPayEasyPin } from "@/issuer/kbpay/easypin";

export default class KBPayClient extends KBPayRestAPI implements CardIssuerClient {
    async easyPin(): Promise<KBPayEasyPin> {
        const easyPinClient = new KBPayEasyPin(this.client);
        await easyPinClient.createSession();
        return easyPinClient;
    }
}