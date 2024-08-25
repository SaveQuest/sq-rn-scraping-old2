import CardIssuerClient from "../../client";
import KBPayRestAPI from "./http";
import { KBPayEasyPin } from "../kbpay/easypin";

export default class KBPayClient extends KBPayRestAPI implements CardIssuerClient {
    async easyPin(): Promise<KBPayEasyPin> {
        const easyPinClient = new KBPayEasyPin(this.client);
        await easyPinClient.createSession();
        return easyPinClient;
    }
}
