import {
    EasyPinSendSMSCodeError,
    EasyPinVerifySMSCodeError
} from "@/errors/kbpay";
import {
    SMSVerifyRequestForm
} from "@/issuer/kbpay/easypin/interfaces";
import { AxiosInstance } from 'axios';
import qs from "qs";

export class EasyPinRegisterSMSVerify {
    private requestForm: SMSVerifyRequestForm | undefined;

    constructor(private client: AxiosInstance) {
        this.client = client;
    }

    async request(data: SMSVerifyRequestForm): Promise<EasyPinRegisterSMSVerify> {
        this.requestForm = data;
        const response = await this.client.post('/CMN/API/MODMCXHIACMC0014', qs.stringify({
            userNm1: data.name,
            smsUserSsno1: data.SSNOFirst,
            smsUserSsno2: data.SSNOSecond,
            phoneNo: data.phone,
            telCom: data.telecom,
            orderType: "2",
            selfCertnResnNo: "15",
        }), {
            params: {
                isAjax: "Y",
                isNoFrame: "Y",
                responseContentType: "json",
                mainCC: "a",
                smsAttackCheck: "Y",
            }
        });
        console.log(response.headers)
        if(response.data.errorcode != '0000') {
            throw new EasyPinSendSMSCodeError("고객님의 정보가 일치하지 않습니다", response.data);
        }
        return this;
    }


    async submit(code: string): Promise<undefined> {
        if(!this.requestForm) {
            throw new EasyPinVerifySMSCodeError("SMS 인증 요청이 먼저 이루어져야 합니다");
        }
        if(!code) {
            throw new EasyPinVerifySMSCodeError("인증번호를 입력해주세요");
        }
        const response = await this.client.post('/CMN/API/MODMCXHIACMC0014', qs.stringify(
            {
                userNm1: this.requestForm.name,
                smsUserSsno1: this.requestForm.SSNOFirst,
                smsUserSsno2: this.requestForm.SSNOSecond,
                phoneNo: this.requestForm.phone,
                telCom: this.requestForm.telecom,
                orderType: "2",
                selfCertnResnNo: "15",
                cphnCertnNo: code,
            }
        ), {
            params: {
                isAjax: "Y",
                isNoFrame: "Y",
                responseContentType: "json",
                mainCC: "b",
            }
        });
        if(response.data.errorcode != '0000') {
            throw new EasyPinVerifySMSCodeError("인증번호가 일치하지 않습니다", response.data);
        }
    }
}