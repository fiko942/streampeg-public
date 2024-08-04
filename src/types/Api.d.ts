export default {}

declare global {
    interface APIList {
        active: boolean;
        id: number;
        secretKey: string;
        created: number;
        label: string;
        limitPerday: number;
    }

    interface ApiUsageStats {
        usage: number;
        limit: number;
    }
}