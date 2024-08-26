import makeSQScrapingError from "./base";

export const EasyPinSendSMSCodeError = makeSQScrapingError("kbpay", Error)
export const EasyPinVerifySMSCodeError = makeSQScrapingError("kbpay", Error)
export const EasyPinWebNicknameNotFound = makeSQScrapingError("kbpay", Error)
export const EasyPinInvalidPinFormatError = makeSQScrapingError("kbpay", Error)
