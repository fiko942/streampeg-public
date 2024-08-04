import Database from "./Database";
import moment from 'moment-timezone'
import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'
import { Op } from 'sequelize'

export default class Session {
    private database: Database
    constructor({database}: {
        database: Database
    }) {
        this.database = database
    }

    public async generate(email: string): Promise<string> {
        // Get the userid 
        const res: any = await this.database.user.findOne({
            where: { email },
            attributes: ['id']
        })
        const now = moment().tz('Asia/Jakarta').unix()
        if(!res) { throw new Error('Failed for generate the session: user was not found') }
        const hash = uuidv4()
        await this.database.session.create({
            userId: res.id,
            userEmail: email,
            created: now,
            hash,
            lastAccessed: now,
            userAgent: null,
            ip: null
        })
        return hash
    }

    public async isValid(hash: string): Promise<boolean> {
        const res: any = await this.database.session.findOne({
            where: { hash },
            attributes: ['userEmail']
        })
        if(!res) { return false }
        // Pastikan user verified dan juga tidak diban
        const user: any = await this.database.user.findOne({
            where: { email: res.userEmail },
            attributes: ['banned', 'emailVerified']
        })
        if(!user) { return false }
        if(user.banned) { return false }
        if(!user.emailVerified) { return false }
        return true
    }

    public async detail(hash: string): Promise<SessionDetail> {
        const res: any = await this.database.session.findOne({
            where: { hash }
        })
        if(!res) { throw new Error('INVALID_SESSION') }
        return { id: res.userId, email: res.userEmail }
    }

    public async userDashboardData(session: string): Promise<UserDashboardData> {
        const detail = await this.detail(session)
        const user: any = await this.database.user.findOne({ where: { id: detail.id, email: detail.email }, attributes: ['email', 'name', 'balance'] })
        let expensesToday: number = 0

        // Get expenses today
        const start = moment().tz('Asia/Jakarta').startOf('day').unix()
        const end = moment().tz("Asia/Jakarta").endOf('day').unix()
        const histories: any = await this.database.balanceHistory.findAll({
            where: {
                userEmail: detail.email,
                userId: detail.id,
                at: { [Op.between]: [start, end] },
                change: { [Op.lt]: 0 }
            },
            attributes: ['change']
        })

        for(const history of histories) {
            expensesToday+= history.change
        }
        const scheduledTaskCount = await this.database.task.count({
            where: { userEmail: detail.email, userId: detail.id, statusKey: 'pending' }
        })
        const runningTaskCount = await this.database.task.count({
            where: { userEmail: detail.email, userId: detail.id, statusKey: 'running', pid: { [Op.not]: null } }
        })

        return {
            name: user.name,
            email: user.email,
            runningTask: runningTaskCount,
            scheduledTask: scheduledTaskCount,
            expensesToday,
            balance: user.balance
        }
    }
}