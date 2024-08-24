import makeSQScrapingError from "@/errors/base";

export const EasyPinSendSMSCodeError = makeSQScrapingError("kbpay", Error)
export const EasyPinVerifySMSCodeError = makeSQScrapingError("kbpay", Error)
export const EasyPinWebNicknameNotFound = makeSQScrapingError("kbpay", Error)
