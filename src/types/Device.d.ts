export default {}

declare global {
    interface DevicePerformanceData {
        totalCpu: number;
        usedCpu: number;
        percentageUsedCpu: number;
        totalMemory: number;
        usedMemory: number;
        percentageUsedMemory: number;
        totalNetworkUsageBytes: number;
        osName: string;
        osUserName: string;
        diskUsage: number;
        diskTotal: number;
    }

    interface DevicePerformanceReport {
        usedCpu: number;
        memory: {
            used: number;
            total: number;
            percentage: number;
        };
        networkUsage: number;
        disk: {
            total: number;
            usage: number;
            percentage: number;
        },
        at: number;
    }
}