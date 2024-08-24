export default function makeSQScrapingError(cardIssuerName: string, Base: ErrorConstructor) {
    return class SQScrapingError extends Base {
        public errorData: any;
        public cardIssuerName: string

        constructor(message: string, data?: any) {
            super(message);
            this.errorData = data;
            this.cardIssuerName = cardIssuerName
            Error.captureStackTrace?.(this, SQScrapingError);
        }

        get name(): string {
            return `${this.cardIssuerName}.${this.constructor.name}`;
        }
    }
}