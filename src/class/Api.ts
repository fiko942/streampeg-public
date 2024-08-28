import Database from "./Database";
import { v4 as uuidv4 } from 'uuid'
import moment from 'moment-timezone'
import User from './User'
import { Express, NextFunction, Request, Response } from "express";
import { Op } from "sequelize";
import Task from './Task'
import fs from 'fs'
import Storage from "./Storage";
import validator from 'validator'

export default class Api {
    private database: Database
    private maxPerUser: number
    private user: User
    private headersTokenName: string
    private requireAuthUrl: string[]
    private task: Task
    private storage: Storage

    constructor({ database, user, task, storage }: {
        database: Database,
        user: User,
        task: Task,
        storage: Storage
    }) {
        this.task = task
        this.storage = storage
        this.database = database
        this.maxPerUser = 3
        this.user = user
        this.headersTokenName = 'x-auth-token'
        this.requireAuthUrl = [
            '/api/test',
            '/api/taskstats',
            '/api/balance',
            '/api/files',
            '/api/removefile',
            '/api/tasks',
            '/api/uploadfile',
            '/api/changetaskstate',
            '/api/createtask',
            '/api/removetask',
            '/api/storagestats',
            '/api/taskstats',
        ]
    }

    /**
     * Retrieves the user ID associated with the request based on the provided token.
     *
     * @param {Request} req - The request object containing the token in the headers.
     * @return {Promise<number>} A promise that resolves to the user ID.
     */
    public async getUserIdByReq(req: Request): Promise<number> {
        const token = req.headers[this.headersTokenName] as string
        const decoded = Buffer.from(token, 'base64').toString()
        const secretKey = decoded.split(':')[0]
        const res: any = await this.database.apiKeys.findOne({
            where: { secretKey },
            attributes: ['userId']
        })
        if(!res) { throw new Error(`getUserIdByReq error: failed for find the user id`) }
        return res.userId
    }

    public async test(): Promise<string> {
        return 'It Works!'
    }

    private currentEpoch(): number {
        return moment().tz("Asia/Jakarta").unix()
    }

    public async create(label: string, userId: number): Promise<void> {
        label = label.trim()
        // Check if user is inactive
        const banned = await this.user.isBanned(userId)
        if (banned) { throw new Error('Access denied!') }
        const items = await this.list(userId)
        const len = items.length
        if (len >= 3) { throw new Error('Anda sudah tidak dapat menambahkan api key lagi') }
        // Create
        await this.database.apiKeys.create({
            userId,
            secretKey: uuidv4(),
            created: this.currentEpoch(),
            label: label.length < 1 ? "SECRET_" + uuidv4() : label,
            active: true,
        })
    }

    /**
     * Retrieves a list of API keys for a given user ID, sorted by creation date in descending order.
     * Each API key object in the list includes the active status, ID, secret key, creation date, label,
     * daily usage limit, and usage statistics for that API key.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<APIList[]>} A promise that resolves to an array of API key objects.
     */
    public async list(userId: number): Promise<APIList[]> {
        const res: any = await this.database.apiKeys.findAll({
            where: {
                userId
            },
            order: [
                ['created', 'DESC']
            ]
        })
        let x: APIList[] = [] 
        for(const item of res) {
            x.push({
                active: item.active,
                id: item.id,
                secretKey: item.secretKey,
                created: item.created,
                label: item.label,
                limitPerday: item.limitPerdays,
                stats: await this.getUsageStats(item.id)
            })
        }
        return x
    }

    /**
     * Retrieves the usage statistics for a given secret ID.
     *
     * @param {number} secretId - The ID of the secret key.
     * @return {Promise<ApiUsageStats>} A promise that resolves to an object containing the daily usage limit and the usage count for the given secret ID.
     */
    private async getUsageStats(secretId: number): Promise<ApiUsageStats> {
        const startEpoch = moment().tz('Asia/Jakarta').startOf('days').unix()
        const endEpoch = moment().tz('Asia/Jakarta').endOf('days').unix()
        const todayUsage = await this.database.apiCallsHistory.count({
            where: {
                at: {
                    [Op.between]: [startEpoch, endEpoch],
                },
                secretId
            }
        })
        const limitRes: any = await this.database.apiKeys.findOne({
            where: {
                id: secretId
            },
        })
        const limit = limitRes.limitPerdays
        return {
            limit,
            usage: todayUsage
        }
    }


    /**
     * Checks if the given request is authenticated.
     *
     * @param {Request} req - The request object.
     * @return {Promise<number | false>} A promise that resolves to the ID of the API key if authenticated,
     * or false if not authenticated. Throws an error if the daily usage limit is reached.
     */
    public async isAuthenticatedRequest(req: Request): Promise<number | false> {
        const token = req.headers[this.headersTokenName]
        if (typeof token !== 'string') { return false }
        // Token format: secret_key:timezone:epoch
        const decoded = Buffer.from(token, 'base64').toString()
        const pattern = /^[\S]+:\d+$/;
        if(!pattern.test(decoded)) { throw new Error('Invalid token format') }
        const [secretKey, epoch] = decoded.split(':')
        // Cek waktu
        const cEpoch = this.currentEpoch()
        const allowedEpoch: number[] = [
            cEpoch,
            cEpoch-2,
            cEpoch-1,
            cEpoch+1,
            cEpoch+2
        ]
        const tEpoch = parseInt(epoch)
        if(!allowedEpoch.includes(tEpoch)) { return false }
        // Cek apakah secret key terdaftar
        const res: any = await this.database.apiKeys.findOne({
            where: { secretKey },
            attributes: ['userId', 'id']
        })
        if(!res) { return false }
        const userId = res.userId
        const isBanned = await this.user.isBanned(userId)
        if(isBanned) { return false }
        const secretId = await this.getSecretId(secretKey)
        const stats = await this.getUsageStats(secretId)
        if(stats.usage >= stats.limit) {
            throw new Error(`You've reached the limit today: ${stats.limit}`)
        }
        return res.id
    }

    /**
     * Adds a history entry for the given API key, status code, headers, and path.
     *
     * @param {string} secretKey - The secret key associated with the API key.
     * @param {number} statusCode - The status code of the API call.
     * @param {any} headers - The headers of the API call.
     * @param {string} path - The path of the API call.
     * @return {Promise<void>} A promise that resolves when the history entry is added.
     */
    private async addHistory(secretKey: string, statusCode: number, headers: any, path: string, req: Request, alias: string): Promise<void> {
        const res: any = await this.database.apiKeys.findOne({
            where: {
                secretKey
            },
            attributes: ['userId']
        })
        if (!res) {
            console.error('Failed for add history: api key not found')
            return
        }

        await this.database.apiCallsHistory.create({
            secretKey,
            userId: res.userId,
            at: this.currentEpoch(),
            statusCode,
            headers: JSON.stringify(headers),
            path,
            method: req.method,
            payload: JSON.stringify(req.body),
            alias,
            secretId: await this.getSecretId(secretKey)
        })
    }

    /**
     * Retrieves the secret key associated with the given ID from the API keys table.
     *
     * @param {number} id - The ID of the API key.
     * @return {Promise<string>} A promise that resolves to the secret key if found, or throws an error if not found.
     */
    private async getSecretKeyById(id: number): Promise<string> {
        const res: any = await this.database.apiKeys.findOne({
            where: { id },
            attributes: ['secretKey']
        })
        if (!res) { throw new Error('Failed for get secret key by id: API key not found') }
        return res.secretKey
    }

    /**
     * Retrieves the ID associated with the given secret key from the API keys table.
     *
     * @param {string} secretKey - The secret key used to authenticate the API calls.
     * @return {Promise<number>} A promise that resolves to the ID if found, or throws an error if not found.
     */
    public async getSecretId(secretKey: string): Promise<number> {
        const res: any = await this.database.apiKeys.findOne({ where: { secretKey }, attributes: ['id'] })
        if(!res) { throw new Error('Secret key was not found!') }
        return res.id
    }

    /**
     * Middleware function to handle authentication for requests.
     *
     * @param {Request} req - The request object.
     * @param {Response} res - The response object.
     * @param {NextFunction} next - The next function to call in the middleware chain.
     * @return {Promise<void>} - A promise that resolves when the middleware function is complete.
     */
    public async catchMiddleware(req: Request, res: Response, next: NextFunction) {
        const path = req.path.toLowerCase().split("?")[0].split("#")[0]
        if (this.requireAuthUrl.includes(path)) {
            try {
                // Make sure the token is valid
                const valid = await this.isAuthenticatedRequest(req)
                if (valid === false) {
                    return res.status(401).json({
                        error: true,
                        msg: 'Unauthorized',
                        code: "UNAUTHORIZED",
                        data: null
                    })
                } else {
                    const secretKey = await this.getSecretKeyById(valid)
                    const historyAlias = uuidv4()
                    const id = await this.getSecretId(secretKey)
                    await this.addHistory(secretKey, 200, req.headers, path, req, historyAlias)
                    res.setHeader('X-Request-ID', historyAlias)
                    next()
                }
            } catch (err: any) {
                res.json({
                    error: true,
                    msg: err.message
                })
            }
        } else { next() }
    }

    /**
     * Sets the active state of an API key for a given user.
     *
     * @param {number} id - The ID of the API key to update.
     * @param {boolean} state - The new active state for the API key.
     * @param {number} userId - The ID of the user associated with the API key.
     * @return {Promise<void>} A promise that resolves when the update is complete.
     */
    public async setActive(id: number, state: boolean, userId: number): Promise<void> {
        await this.database.apiKeys.update({
            active: state
        }, {
            where: {
                userId,
                id
            }
        })
        await new Promise(r => setTimeout(r, 1000))
    }

    /**
     * Resets the secret key for a given API key ID and user ID.
     *
     * @param {number} id - The ID of the API key to reset.
     * @param {number} userId - The ID of the user associated with the API key.
     * @return {Promise<string>} A promise that resolves to the new secret key.
     */
    public async reset(id: number, userId: number): Promise<string> {
        const newApiKey = uuidv4()
        await this.database.apiKeys.update({
            secretKey: newApiKey,
        }, {
            where: {
                userId,
                id
            }
        })
        return newApiKey
    }

    /**
     * Retrieves the statistics of tasks for a given user.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<ApiTaskStats>} A promise that resolves to an object containing the number of running, pending, and stopped tasks for the user.
     */
    public async taskStats(userId: number): Promise<ApiTaskStats> {
        const running = await this.database.task.count({
            where: { userId, statusKey: 'running' }
        })
        const pending = await this.database.task.count({
            where: { userId, statusKey: 'pending' }
        })
        const stopped = await this.database.task.count({
            where: { userId, statusKey: 'stopped' }
        })
        return { running, pending, stopped }
    }

    /**
     * Retrieves the balance of a user from the database.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<number>} A promise that resolves to the user's balance.
     * @throws {Error} If no row is found for the given user ID.
     */
    public async balance(userId: number): Promise<number> {
        const balance: any = await this.database.user.findOne({
            where: { id: userId },
            attributes: ['balance']
        })
        if(!balance) { throw new Error('Balance error no row cant be found') }
        return balance.balance
    }

    /**
     * Retrieves files for a given user and formats them.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<ApiFile[]>} A promise that resolves to an array of formatted files.
     */
    public async files(userId: number): Promise<ApiFile[]> {
        let files: ApiFile[] = []
        const res: any = await this.database.files.findAll({
            where: { userId },
            order: [['created', 'DESC']]
        })
        for(const item of res) {
            files.push({
                id: item.alias,
                name: item.originalName,
                size: { bytes: item.bytesSize },
                uploaded: {
                    epoch: item.created,
                    timezone: "Asia/Jakarta",
                    iso: moment(item.created * 1000).tz('Asia/Jakarta').toISOString()
                },
                mimeType: item.mimeType,
                folder: item.folder,
                publicAccess: item.publicAccess
            })
        }
        return files
    }

    /**
     * Removes a file from the storage.
     *
     * @param {string} id - The ID of the file to be removed.
     * @param {"trash" | "permanent"} type - The type of removal, either "trash" or "permanent".
     * @return {Promise<void>} A promise that resolves when the file is successfully removed.
     * @throws {Error} If the file is not found.
     * @throws {Error} If the file is used by a task and the removal type is "permanent".
     */
    public async removeFile(id: string, type: "trash" | "permanent"): Promise<void> {
        const types: string[] = ['trash', 'permanent']
        if(!types.includes(type)) { throw new Error('Invalid type argument') }
        const exists = await this.storage.exists(id)
        if(!exists) { throw new Error('File not found') }
        if(type === 'trash') {
            await this.database.files.update({
                folder: "trash"
            }, {
                where: { alias: id }
            })
        } else {
            // Check file is used by task
            const taskNamesUsedByFile = await this.storage.usedTasksByFile(id)
            if(taskNamesUsedByFile.length > 0) { throw new Error(`Failed for delete the file because file is used by task: ${taskNamesUsedByFile.join(', ')}.`) }
            // Delete file from the storage
            const localPath = await this.storage.absPath(id)
            if(fs.existsSync(localPath)) { fs.unlinkSync(localPath) }
            // Remove row database
            await this.database.files.destroy({
                where: { alias: id }
            })
        }
    }

    /**
     * Retrieves all tasks associated with a given user ID.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<TaskItem[]>} A promise that resolves to an array of TaskItem objects representing the tasks.
     */
    public async tasks(userId: number): Promise<TaskItem[]> {
        const aliasesRes: any = await this.database.task.findAll({
            where: { userId },
            attributes: ['alias'],
            order: [['id', 'DESC']]
        })
        const aliases: string[] = aliasesRes.map((x: any) => x.alias)
        let items: TaskItem[] = []
        for(const alias of aliases) {
            items.push(await this.task.detail(alias))
        }
        return items
    }




    /**
     * Create a task with given parameters.
     *
     * @param {Object} params - The parameters for create a task.
     * @param {string} params.name - The name of the task.
     * @param {number | null} params.schedule - The epoch (milliseconds) of scheduled time in asia/jakarta timezone.
     * @param {boolean} params.shuffle - If true, the files will be shuffled.
     * @param {boolean} params.infiniteLoop - If true, the task will be infinite loop.
     * @param {string[]} params.files - The array of file aliases.
     * @param {string} params.streamKey - The stream key.
     * @param {string} params.streamUrl - The url of the stream key.
     * @param {number} params.userId - The user id.
     * @param {number} params.repeat - The repeat value.
     * @param {number | null} params.autoStopAt - The epoch (milliseconds) of auto stop time in asia/jakarta timezone.
     * @return {Promise<void>} A promise that resolves when the task is created.
     * @throws {Error} If the parameters is invalid.
     */
    public async createTask({name, schedule, shuffle, infiniteLoop, files, streamKey, streamUrl, userId, repeat, autoStopAt}: {
        name: string,
        schedule: number | null,
        shuffle: boolean,
        infiniteLoop: boolean,
        files: string[],
        streamKey: string,
        streamUrl: string,
        userId: number,
        repeat: number,
        autoStopAt: null | number
    }): Promise<void> {
        // Here's the validation
        name = name.trim()
        if(!streamUrl.endsWith('/')) {
            streamUrl+= '/'
        }
        if(typeof repeat !== 'number' || repeat < 1) { repeat = 1 }
        if(name.length < 1) { throw new Error('Name is cant be empty') }
        if(files.length < 1) { throw new Error('Files is cant be empty') }
        for(const file of files) {
            const exists = await this.storage.exists(file)
            if(!exists) { throw new Error(`File ${file} isn't exists`) }
            const fDet = await this.storage.fileInformation(file)
            if(!fDet.mimeType.startsWith('video/')) { throw new Error(`File "${file}" is not an video`) }
        }
        const validUrl = validator.isURL(streamUrl, { protocols: ['rtmp', 'rtmps'] })
        if(!validUrl) { throw new Error('Please provide the valid server key url') }
        if(streamUrl.trim().length < 1) { throw new Error('Please provide the server key') }
        // Here's the create
        const now = this.currentEpoch()
        const email = (await this.user.detail(userId, 'id')).email
        const alias = uuidv4()
        await this.database.task.create({
            alias,
            name,
            scheduleEnabled: typeof schedule === 'number',
            scheduleTime: schedule, // epoch with asia/jakarta timezone
            fileShuffle: shuffle,
            fileRepeat: repeat,
            fileAliases: JSON.stringify(files),
            streamKey,
            pid: null,
            statusColor: 'orange',
            statusMessage: "Tugas berhasil dibuat",
            statusTitle: "Dibuat",
            statusKey: "stopped",
            created: now,
            userId,
            userEmail: email,
            currentLiveFile: null,
            currentLiveIndex: 0,
            infiniteLoop,
            platformKey: 'CUSTOM',
            platformUrl: streamUrl,
            autoStopAt
        })
        this.task.spawnTask(alias)
    }

    /**
     * Retrieves the session hash associated with the given user ID.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<string>} The session hash associated with the user ID.
     * @throws {Error} If there is no session found for the user's account.
     */
    public async getSessionByUserId(userId: number): Promise<string> {
        const res: any = await this.database.session.findOne({
            where: { userId },
            attributes: ['hash']
        })
        if(!res) { throw new Error("There's no session found for your account") }
        return res.hash
    }

    /**
     * Uploads a file to the storage system.
     *
     * @param {number} userId - The ID of the user uploading the file.
     * @param {Express.Multer.File} file - The file to be uploaded.
     * @return {Promise<void>} A promise that resolves when the file has been uploaded.
     */
    public async uploadFile(userId: number, file: Express.Multer.File): Promise<void> {
        const hash = await this.getSessionByUserId(userId)
        await this.storage.uploadFile(file, hash)
    }

    /**
     * Changes the state of a task.
     *
     * @param {string} id - The ID of the task.
     * @param {"stop" | "start"} state - The new state of the task. Must be either "stop" or "start".
     * @return {Promise<void>} A promise that resolves when the task state has been changed.
     * @throws {Error} If the state is not recognized.
     * @throws {Error} If the task is already stopped and the state is set to "stop".
     * @throws {Error} If the task is already running, pending, or restarting and the state is set to "start".
     */
    public async changeTaskState(id: string, state: "stop" | "start"): Promise<void> {
        const states: string[] = ['stop', 'start']
        if(!states.includes(state)) { throw new Error('State is not recognized') }
        const det = await this.task.detail(id)
        if(state === 'stop') {
            if(det.statusKey === 'stopped') { throw new Error('Status of this task is currently stopped') }
            await this.task.stop(id)
        } else {
            if(det.statusKey === 'running' || det.statusKey === 'pending' || det.statusKey === 'restarting') {
                throw new Error('Status of this task is cant be started')
            }
            await this.task.start(id)
        }
    }
    
    /**
     * Removes a task by its alias.
     *
     * @param {string} alias - The alias of the task to be removed.
     * @return {Promise<void>} A promise that resolves when the task has been removed.
     */
    public async removeTask(alias: string): Promise<void> {
        const det = await this.task.detail(alias)
        if(det.statusKey !== 'stopped') {
            await this.task.stop(alias)
        }
        await this.database.task.destroy({
        where: { alias }
        })
    }

    /**
     * Retrieves storage statistics for a user.
     *
     * @param {number} userId - The ID of the user.
     * @return {Promise<StorageStats>} A promise that resolves to the storage statistics for the user.
     */
    public async storageStats(userId: number): Promise<StorageStats> {
        const hash = await this.getSessionByUserId(userId)
        const stats = await this.storage.stats(hash)
        return stats
    }
}