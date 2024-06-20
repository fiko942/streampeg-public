import Database from "./Database";
import moment from 'moment-timezone'
import crypto from 'crypto'
import { v4 as uuidv4 } from 'uuid'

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
}