import Database from "./Database";
import fs from 'fs'
import path from 'path'
import Session from "./Session";
import User from "./User";
import { v4 as uuidv4 } from 'uuid'
import moment from "moment-timezone";
import { Op, Sequelize } from "sequelize";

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
        this.localDirectory = path.join('./streampeg-files')
        if(!fs.existsSync(this.localDirectory)) { fs.mkdirSync(this.localDirectory) }
    }

    public async absPath(alias: string): Promise<string> {
        const res: any = await this.database.files.findOne({ where: { alias: alias } })
        if(!res) { throw new Error('File was not found with alias: ' + alias) }
        return path.resolve(path.join(
            this.localDirectory,
            `${res.userId}_${res.userEmail}`,
            alias
        ))
    }

    public async uploadFile(file: Express.Multer.File, sessionHash: string): Promise<void> {
        const sessionDetail = await this.session.detail(sessionHash)
        const stats = await this.stats(sessionHash)
        if((stats.used + file.size) > stats.limit) { throw new Error('Gagal mengupload file, penyimpanan Anda tidak cukup') }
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

    public async files(sessionHash: string, search: string, page: number, folder: string): Promise<StorageFile[]> {
        let _: StorageFile[] = []
        const detail = await this.session.detail(sessionHash)
        const limit = 30
        const res: any = await this.database.files.findAll({
            where: {
                userId: detail.id,
                userEmail: detail.email,
                [Op.and]: [
                    Sequelize.where(Sequelize.fn('LOWER', Sequelize.col('originalName')), {
                        [Op.like]: `%${search.trim().toLowerCase()}%`
                    })
                ],
                folder
            },
            limit: limit,
            offset: page * limit,
            order: [
                ['created', 'DESC']
            ]
        })
        for(const item of res){
            _.push({
                alias: item.alias,
                originalName: item.originalName,
                size: item.bytesSize,
                mimeType: item.mimeType,
                folder: item.folder,
                aliasShare: item.aliasShare,
                publicAccess: item.publicAccess,
                created: item.created
            })
        }
        return _
    }

    public async preview(alias: string, session: string): Promise<StoragePreview> {
        const sessionDetail = await this.session.detail(session)
        const res: any = await this.database.files.findOne({ where: { alias: alias, userId: sessionDetail.id, userEmail: sessionDetail.email} })
        if(!res) { throw new Error('404_FILE_NOT_FOUND') }
        const targetFilePath = path.join(this.localDirectory, `${sessionDetail.id}_${sessionDetail.email}`, res.alias)
        if(!fs.existsSync(targetFilePath)) { throw new Error('404_LOCAL_FILE_NOT_AVAILABLE') }
        return {
            buffer: fs.readFileSync(targetFilePath),
            filename: res.originalName,
            mimeType: res.mimeType
        }
    }

    public async download(alias: string): Promise<StoragePreview> {
        const res: any = await this.database.files.findOne({
            where: { alias }
        })
        if(!res) { throw new Error('404_FILE_NOT_FOUND') }
        // Check the user id and user email
        const targetFilePath = path.join(this.localDirectory, `${res.userId}_${res.userEmail}`, alias)
        if(!fs.existsSync(targetFilePath)) { throw new Error('404_LOCAL_FILE_NOT_AVAILABLE') }
        return {
            buffer: fs.readFileSync(targetFilePath),
            filename: res.originalName,
            mimeType: res.mimeType
        }
    }

    public async shareDetail(alias: string, session: string): Promise<StorageShareDetail> {
        const sessionDetail = await this.session.detail(session)
        const res: any = await this.database.files.findOne({
            where: { userId: sessionDetail.id, userEmail: sessionDetail.email, alias }
        })

        if(!res) { throw new Error('File not found') }
        return {
            filename: res.originalName,
            alias: res.alias,
            aliasShare: res.aliasShare,
            publicAccess: res.publicAccess
        }
    }

    public async changePublicAccess(alias: string, session: string, state: boolean): Promise<void> {
        const sessionDetail = await this.session.detail(session)
        const aliasShare = btoa(uuidv4())
        await this.database.files.update({
            publicAccess: state,
            aliasShare: state ? aliasShare : null
        }, {
            where: { alias, userEmail: sessionDetail.email, userId: sessionDetail.id }
        })
    }

    public async dl(publicAlias: string): Promise<StoragePreview> {
        const res: any = await this.database.files.findOne({
            where: { aliasShare: publicAlias }
        })
        if(!res) { throw new Error('404_FILE_NOT_FOUND') }
        const filePath = path.join(this.localDirectory, `${res.userId}_${res.userEmail}`, res.alias)
        if(!fs.existsSync(filePath)) { throw new Error('404_LOCAL_FILE_NOT_EXISTS') }
        return {
            filename: res.originalName,
            buffer: fs.readFileSync(filePath),
            mimeType: res.mimeType
        }
    }

    public async fileInformation(alias: string): Promise<StorageFileInformation> {
        const res: any = await this.database.files.findOne({
            where: { alias }
        })
        if(!res) { throw new Error('404_FILE_NOT_FOUND') }
        return {
            filename: {
                original: res.originalName,
            },
            size: res.bytesSize,
            uploaded: res.created,
            mimeType: res.mimeType,
            alias: alias,
            aliasShare: res.aliasShare,
            folder: res.folder,
            publicAccess: res.publicAccess
        }
    }

    public async changeFolder(alias: string, folder: string): Promise<void> {
        await this.database.files.update({
            folder
        }, { where: { alias } })
    }

    public async remove(aliases: string[], session: string): Promise<void> {
        const sessionDetail = await this.session.detail(session)
        // get all tasks from this users
        const tasks: any = (await this.database.task.findAll({
            where: {
                userEmail: sessionDetail.email,
                userId: sessionDetail.id,
            },
            attributes: ['name', 'fileAliases']
        })).map((x: any) => {
            return {
                ...x,
                fileAliases: JSON.parse(x.fileAliases)
            }
        })

        for(const alias of aliases) {
            let taskNamesUsed: string[] = []
            for(const task of tasks) {
                if(task.fileAliases.includes(alias)) {
                    taskNamesUsed.push(task.dataValues.name)
                }
            }
            if(taskNamesUsed.length > 0) {
                const fileDetail = await this.fileInformation(alias)
                throw new Error(`Gagal menghapus file ${fileDetail.filename.original} karena file masih digunakan oleh tugas: ${taskNamesUsed.join(', ')}.`)
            }
        }

        for(const alias of aliases) {
            const res: any = await this.database.files.findOne({
                where: { alias },
                attributes: ['userId', 'userEmail']
            })
            if(!res) { continue }
            const filePath = path.join(this.localDirectory, `${res.userId}_${res.userEmail}`, alias)
            if(fs.existsSync(filePath)) { fs.unlinkSync(filePath) }
            await this.database.files.destroy({ where: { alias } })
        }
    }

    /**
     * Checks if a file exists in the database.
     *
     * @param {string} alias - The alias of the file to check.
     * @return {Promise<boolean>} True if the file exists, false otherwise.
     */
    public async exists(alias: string): Promise<boolean> {
        const count = await this.database.files.count({
            where: { alias }
        })
        return count > 0
    }

    /**
     * Retrieves the original names of files with the provided aliases from the database.
     *
     * @param {string[]} aliases - An array of file aliases to query.
     * @return {Promise<string[]>} A promise that resolves to an array of original file names.
     */
    public async getFileNames(aliases: string[]): Promise<string[]> {
        let names: string[] = []
        const res: any = await this.database.files.findAll({
            where: {
                alias: {
                    [Op.in]: aliases
                }
            },
            attributes: ['originalName']
        })
        for(const item of res) {
            names.push(item.originalName)
        }
        return names
    }

    public async emptyTrash(session: string): Promise<void> {
        const detail = await this.session.detail(session)
        const res: any = await this.database.files.findAll({
            where: { folder: "trash", userId: detail.id, userEmail: detail.email },
            attributes: ['alias']
        })
        await this.remove(res.map((x: any) => x.alias), session)
    }

    public async typedFiles(session: string, mimeTypes: string[], folder: string): Promise<StorageFile[]> {
        let _: StorageFile[] = []
        const sessionDetail = await this.session.detail(session)
        const files: any = await this.database.files.findAll({
            where: {
                mimeType: {
                    [Op.in]: mimeTypes
                },
                userId: sessionDetail.id,
                userEmail: sessionDetail.email,
                folder
            },
            order: [
                ['id', 'DESC']
            ]
        })
        for(const file of files) {
            _.push({
                alias: file.alias,
                originalName: file.originalName,
                size: file.bytesSize,
                mimeType: file.mimeType,
                folder: file.folder,
                aliasShare: file.aliasShare,
                publicAccess: file.publicAccess,
                created: file.created
            })
        }
        return _
    }

    /**
     * Retrieves the names of tasks that are associated with the provided file alias.
     *
     * @param {string} fileAlias - The alias of the file to search for in task fileAliases.
     * @return {Promise<string[]>} An array of task names associated with the provided file alias.
     */
    public async usedTasksByFile(fileAlias: string): Promise<string[]> {
        const tasks: any = await this.database.task.findAll({
            attributes: ['name', 'fileAliases']
        })
        let usedNames: string[] = []
        for(const task of tasks) {
            const fileAliases = JSON.parse(task.fileAliases)
            if(fileAlias.includes(fileAlias)) { usedNames.push(task.name) }
        }
        return usedNames
    }
}