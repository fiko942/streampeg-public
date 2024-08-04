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
        isDeveloper: boolean;
        name: string;
    }

    interface UserProfile {
        name: string;
        email: string;
        created: number;
        balance: number;
        status: 4003 | 4004 // 4003 is regular, and 4004 is developer
    }
}