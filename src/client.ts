import CardIssuerClient from "@/issuer/interfaces";

type Constructor<T extends CardIssuerClient> = {
    new (...args: any[]): T;
};

export default class Client<T extends CardIssuerClient> {
    private readonly issuer: Constructor<T>;

    constructor(options: { issuer: Constructor<T> }) {
        this.issuer = options.issuer;
    }

    create(): T {
        return new this.issuer();
    }
}
