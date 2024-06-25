export default {}

declare global {
    interface UserDetail {
        email: string;
        id: string;
        password: string | null;
        emailVerified: boolean;
        banned: boolean;
        timezone: string;
        created: number;
        alias: string | null;
        ip: string;
        balance: number;
    }
}