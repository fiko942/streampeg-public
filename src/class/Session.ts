import Database from "./Database";
import moment from 'moment-timezone'
import crypto from 'crypto'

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
        const hash = crypto.randomBytes(200).toString('hex')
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
}