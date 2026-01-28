export type DecodedToken = {
    sub: string;
    aut: string;
    aud: string;
    nbf: number;
    role: string[];
    azp: string;
    scope: string;
    iss: string;
    exp: number;
    iat: number;
    jti: string;
    client_id: string;
    username: string;
};