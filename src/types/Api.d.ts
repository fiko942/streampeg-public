export default {}

declare global {
    interface APIList {
        active: boolean;
        id: number;
        secretKey: string;
        created: number;
        label: string;
        limitPerday: number;
        stats?: ApiUsageStats
    }

    interface ApiUsageStats {
        usage: number;
        limit: number;
    }

    interface ApiTaskStats {
        running: number;
        pending: number;
        stopped: number;
    }
}