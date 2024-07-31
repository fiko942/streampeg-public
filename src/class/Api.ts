import Database from "./Database";
import { v4 as uuidv4 } from 'uuid'
import moment from 'moment-timezone'
import User from './User'

export default class Api {
    private database: Database
    private maxPerUser: number
    private user: User

    constructor({database, user}: {
        database: Database,
        user: User
    }) {
        this.database = database
        this.maxPerUser = 3
        this.user = user
    }

    private currentEpoch(): number {
        return moment().tz("Asia/Jakarta").unix()
    }

    public async create(label: string, userId: number): Promise<void> {
        label = label.trim()
        // Check if user is inactive
        const banned = await this.user.isBanned(userId)
        if(banned) { throw new Error('Access denied!') }
        const items = await this.list(userId)
        const len = items.length
        if(len >= 3) { throw new Error('Anda sudah tidak dapat menambahkan api key lagi') }
        // Create
        await this.database.apiKeys.create({
            userId,
            secretKey: uuidv4(),
            created: this.currentEpoch(),
            label: label.length < 1 ? "SECRET_" + uuidv4() : label,
            active: true,
        })
    }

    public async list(userId: number): Promise<APIList[]> {
        const res: any = await this.database.apiKeys.findAll({
            where: {
                userId
            },
            order: [
                ['created', 'DESC']
            ]
        })
        return res.map((y: any) => {
            return {
                active: y.active,
                id: y.id,
                secretKey: y.secretKey,
                created: y.created,
                label: y.label
            }
        })
    }
}