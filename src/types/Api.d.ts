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

    interface ApiFile {
        id: string;
        name: string;
        size: { bytes: number };
        uploaded: { epoch: number; timezone: "Asia/Jakarta", iso: string },
        mimeType: string;
        folder: string;
        publicAccess: boolean;
    }
}