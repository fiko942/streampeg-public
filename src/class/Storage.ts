import Database from "./Database";
import fs from 'fs'
import path from 'path'

export default class Storage {
    private database: Database
    private localDirectory: string

    constructor({database}: {
        database: Database
    }) {
        this.database = database
        this.localDirectory = path.join(__dirname, '../', 'cloud-storage-files')
        if(!fs.existsSync(this.localDirectory)) { fs.mkdirSync(this.localDirectory) }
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
        } else {
            await this.database.userLimitStorage.update({
                bytesLimit: limitMB * 1e+6
            }, {
                where: { userId }
            })
        }
    }
}