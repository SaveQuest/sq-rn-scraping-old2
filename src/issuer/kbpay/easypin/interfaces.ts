export namespace vestPin {
    export interface requiredAuthData {
        authData: Record<string, string>
    }
    export interface vestPinData {
        signedData: string
        publicKey: string
        encPin: string
        encSeed: string
    }
}

export enum Telecom {
    SKT = '1',
    KT = '2',
    LGU = '3',
    SKT_MVNO = '4',
    KT_MVNO = '5',
    LGU_MVNO = '6',
}

export interface SMSVerifyRequestForm {
    name: string;
    telecom: Telecom;
    phone: string;
    SSNOFirst: string;
    SSNOSecond: string;
}