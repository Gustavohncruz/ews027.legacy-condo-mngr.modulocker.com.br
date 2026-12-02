export declare class LoginDTO {
    id: string;
    name: string;
    nick: string;
    email: string;
    phone: string;
    tokens: {
        auth: string;
        refresh: string;
    };
    accounts: any[];
    currentAccount: {
        type: string;
        id: string;
        pages: any[];
        endpoints: any[];
    };
}
