import Database from "./Database";
import fs from 'fs'
import path from 'path'
import Session from "./Session";
import User from "./User";
import { v4 as uuidv4 } from 'uuid'
import moment from "moment-timezone";

export default class Storage {
    private database: Database
    private localDirectory: string
    private session: Session
    private user: User

    constructor({database, session, user}: {
        database: Database,
        session: Session,
        user: User
    }) {
        this.database = database
        this.session = session
        this.user = user
        this.localDirectory = path.join(__dirname, '../', 'cloud-storage-files')
        if(!fs.existsSync(this.localDirectory)) { fs.mkdirSync(this.localDirectory) }
    }

    public async uploadFile(file: Express.Multer.File, sessionHash: string): Promise<void> {
        const sessionDetail = await this.session.detail(sessionHash)
        const alias = uuidv4()
        // Prepare the directory
        const targetDir = path.join(this.localDirectory, `${sessionDetail.id}_${sessionDetail.email}`)
        if(!fs.existsSync(targetDir)) { fs.mkdirSync(targetDir) }
        const targetFile = path.join(targetDir, alias)
        fs.writeFileSync(targetFile, file.buffer)
        const now = moment().tz('Asia/Jakarta').unix()
        await this.database.files.create({
            originalName: file.originalname,
            bytesSize: file.size,
            created: now,
            userId: sessionDetail.id,
            userEmail: sessionDetail.email,
            mimeType: file.mimetype,
            alias,
            aliasShare: null,
            publicAccess: false,
        })
    }

    public async getLimit(userId: number): Promise<number> {
        const res: any = await this.database.userLimitStorage.findOne({
            where: { userId },
            attributes: ['bytesLimit']
        })
        return res.bytesLimit
    }

    public async setLimit(userId: number, limitMB: number): Promise<void> {
        const count = await this.database.userLimitStorage.count({
            where: { userId }
        })
        if(count < 1) {
            // Create it
            await this.database.userLimitStorage.create({
                userId,
                bytesLimit: limitMB * 1e+6
            })
        } else { // update it
            await this.database.userLimitStorage.update({
                bytesLimit: limitMB * 1e+6
            }, {
                where: { userId }
            })
        }
    }

    public async stats(sessionHash: string): Promise<StorageStats> {
        const sessionDetail = await this.session.detail(sessionHash)
        const targetDir = path.join(this.localDirectory, `${sessionDetail.id}_${sessionDetail.email}`)
        if(!fs.existsSync(targetDir)) { fs.mkdirSync(targetDir) } // Init dir if not exists
        const limit = await this.getLimit(sessionDetail.id)
        // Calculate the used files
        let usedBytes = 0
        for(const file of fs.readdirSync(targetDir).map(x => path.join(targetDir, x))) {
            const stat = fs.statSync(file)
            usedBytes+= stat.size
        }

        // Get the used percentage  
        return {
            used: usedBytes,
            limit,
            usedPercentage: Math.round((usedBytes / limit) * 100)
        }
    }
}