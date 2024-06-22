export default {}

declare global {
    interface StorageStats {
        limit: number;
        used: number;
        usedPercentage: number;
    }
}