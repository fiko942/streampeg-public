import Database from './Database'
import * as os from 'os'
import si from 'systeminformation'
import moment from 'moment-timezone'
import { Op } from 'sequelize'

export default class Device {
    private database: Database

    public async performanceData(): Promise<DevicePerformanceData> {
        const cpuData = await si.currentLoad();
        const totalCpu = cpuData.cpus.length * 100;
        const usedCpu = cpuData.currentLoad;
        const percentageUsedCpu = cpuData.currentLoad;

        // Get memory data
        const totalMemory = os.totalmem();
        const freeMemory = os.freemem();
        const usedMemory = totalMemory - freeMemory;
        const percentageUsedMemory = (usedMemory / totalMemory) * 100;

        // Get network data
        const networkInterfaces = await si.networkStats();
        const totalNetworkUsageBytes = networkInterfaces.reduce((total, iface) => total + iface.tx_bytes + iface.rx_bytes, 0);

        // Get OS data
        const osName = os.type() + ' ' + os.release();
        const osUserName = os.userInfo().username;

        // Get disk data
        const diskSize = await si.fsSize();
        const totalDiskUsageBytes = diskSize.reduce((total, disk) => total + disk.used, 0);
        const totalDiskTotalBytes = diskSize.reduce((total, disk) => total + disk.size, 0);

        return {
            totalCpu,
            usedCpu,
            percentageUsedCpu,
            totalMemory,
            usedMemory,
            percentageUsedMemory,
            totalNetworkUsageBytes,
            osName,
            osUserName,
            diskUsage: totalDiskUsageBytes,
            diskTotal: totalDiskTotalBytes,
        };
    }

    public async performanceReports(days: number): Promise<DevicePerformanceReport[]> {
        const start = moment().tz('Asia/Jakarta').subtract(3, 'hour').unix()
        const end = moment().tz('Asia/Jakarta').unix()
        const res: any = await this.database.performance.findAll({
            where: {
                at: {
                    [Op.between]: [start, end]
                },
            },
            order: [
                ['at', "DESC"]
            ]
        })
        let _: DevicePerformanceReport[] = []
        for(const item of res) {
            _.push({
                usedCpu: item.usedCpu,
                memory: {
                    used: item.usedMemory,
                    total: item.totalMemory,
                    percentage: item.percentageUsedMemory,
                },
                networkUsage: item.networkUsage,
                disk: {
                    total: item.diskTotal,
                    usage: item.diskUsage,
                    percentage: (item.diskUsage / item.diskTotal) * 100
                },
                at: item.at
            })
        }
        return _
    }
    
    private async recordPerformance({every}: {
        every: number
    }): Promise<void> {
        while(true) {
            const performanceData = await this.performanceData()
            const now = moment().tz('Asia/Jakarta').unix()
            await this.database.performance.create({
                at: now,
                usedCpu: performanceData.usedCpu,
                totalMemory: performanceData.totalMemory,
                usedMemory: performanceData.usedMemory,
                percentageUsedMemory: performanceData.percentageUsedMemory,
                networkUsage: performanceData.totalNetworkUsageBytes,
                diskUsage: performanceData.diskUsage,
                diskTotal: performanceData.diskTotal
            })
            const expiredtime = moment().tz('Asia/Jakarta').subtract(5, 'days').unix()
            await this.database.performance.destroy({
                where: {
                    at: {
                        [Op.lt]: expiredtime
                    }
                }
            })
            await new Promise(r => setTimeout(r, every))
        }
    }

    constructor({ database }: {
        database: Database
    }) {
        this.database = database
        this.recordPerformance({ every: 60000 })
    }
}