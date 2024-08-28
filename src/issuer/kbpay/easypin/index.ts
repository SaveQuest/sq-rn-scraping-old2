import {AxiosInstance} from "axios";
import {EasyPinRegisterSMSVerify} from "./EasyPinSMSVerify";
import {
    PIN_INTERVAL,
    obfuscatePin, deriveEccKey, eccSignData, derivePinKey, encryptPin, getEncSeed
} from "./common";

import {vestPin} from "./interfaces";
import { EasyPinWebNicknameNotFound } from "../../../errors/kbpay"
import qs from "qs";

function generateFingerPrint(): string {
    const randomBytes = new Uint8Array(32);
    for(let i = 0; i < 32; i++) randomBytes[i] = Math.random() * 0xFF | 0;
    return Buffer.from(randomBytes).toString('base64');
}

function generateRandomSeed(): Buffer {
    const randomBytes = new Uint8Array(32);
    for(let i = 0; i < 32; i++) randomBytes[i] = Math.random() * 0xFF | 0;
    return Buffer.from(randomBytes)
}

export class KBPayEasyPin {
    public smsVerify: EasyPinRegisterSMSVerify
    private readonly vestPinFingerPrint: string;

    constructor(private client: AxiosInstance) {
        this.client = client;
        this.smsVerify = new EasyPinRegisterSMSVerify(client);
        this.vestPinFingerPrint = generateFingerPrint();
    }

    public async createSession(): Promise<void> {
        const response = await this.client.get('/CMN/DVIEW/MOBMCXOHMLGC0032');
        console.log(response.headers["set-cookie"])
    }

    private async getUserID(): Promise<string> {
        const regex = /var userID = '(.*?)';/;
        const response = await this.client.get('/CMN/DVIEW/MOBMCXOHMLGC0032', {
            params: {
                mainCC: "a",
                isMberJoin: "N"
            }
        });
        const match: [any, string] = response.data.match(regex)
        if (match && match[1]) {
            return match[1]
        } else {
            throw new EasyPinWebNicknameNotFound("Failed to get nickname")
        }
    }

    private async getNickName(): Promise<string> {
        const regex = /var nickName = '(.*?)';/;
        const response = await this.client.get('/CMN/DVIEW/MOBMCXOHMLGC0032', {
            params: {
                mainCC: "a",
                isMberJoin: "N"
            }
        });
        const match: [any, string] = response.data.match(regex)
        if (match && match[1]) {
            return match[1]
        } else {
            throw new EasyPinWebNicknameNotFound("Failed to get nickname")
        }
    }

    private async requestAuthData(userId: string): Promise<Record<string, string>> {
        const response = await this.client.post('/CMN/API/MOBMCXOBCZZC0017', {
            authType: "0",
            fingerPrint: this.vestPinFingerPrint,
            msgCode: "REQRID",
            userId: userId,
        }, {
            params: {
                responseContentType: "json",
            }
        });
        return response.data;
    }

    async useVestPin(
        pinCode: string, requiredAuthData: vestPin.requiredAuthData
    ): Promise<vestPin.vestPinData> {
        const ridBytes = Uint8Array.from(Buffer.from(requiredAuthData.authData?.rid!, 'base64'));
        const seed1Bytes = Uint8Array.from(Buffer.from(requiredAuthData.authData?.seed1!, 'base64'));
        
        const obfuscatedPinCode = obfuscatePin(new TextEncoder().encode(pinCode), PIN_INTERVAL);
        const eccKey = deriveEccKey(ridBytes, obfuscatedPinCode, seed1Bytes);

        const publicKey = Buffer.from(eccKey.getPublic('hex'), "hex");
        const encodedFingerPrint = Buffer.from(this.vestPinFingerPrint, "base64");
        const signData = Uint8Array.from(
            Buffer.concat([ridBytes, publicKey, encodedFingerPrint])
        );
        const eccSignedData = eccSignData(eccKey, signData);
        const randomBytesBuffer = generateRandomSeed();
        const pinKey = derivePinKey(randomBytesBuffer);
        const cipher = encryptPin(pinKey, Buffer.from(obfuscatedPinCode));
        const encodedEncPin = JSON.stringify({
            count: 1,
            cipher: cipher.toString('hex'),
            interval: 5,
        }).replaceAll(/\s+/g, '');

        return {
            signedData: eccSignedData,
            publicKey: publicKey.toString("base64"),
            encPin: Buffer.from(encodedEncPin, 'utf-8').toString('hex'),
            encSeed: getEncSeed(randomBytesBuffer),
        }
    }

    async register(pinCode: string): Promise<Record<string, any>> {
        const nickname = await this.getNickName();
        const userId = await this.getUserID();
        const authData = await this.requestAuthData(userId);
        const vestPinData = await this.useVestPin(pinCode, {
            "authData": authData
        });

        const response = await this.client.post(
            "/CMN/API/MOBMCXOHMLGC0032",
            qs.stringify({
                signedData: vestPinData.signedData,
                pub1: vestPinData.publicKey,
                token: authData.token,
                fingerPrint: this.vestPinFingerPrint,
                nickName: nickname,
                hrid: authData.hrid,
                encPin: vestPinData.encPin,
                encSeed: vestPinData.encSeed,
            }), {
                params: {
                    isAjax: 'Y',
                    isNoFrame: 'Y',
                    responseContentType: 'json',
                    mainCC: 'b',
                }
        })
      if (response.data.errorcode == "9999") {
            const errorMessage = response.data.errormessage;
            if (errorMessage.startsWith("연속된 3자리/동일숫자 연속 3개")) {
              throw new EasyPinWebNicknameNotFound(errorMessage);
            }
      }
        return response.data;
    }
}
