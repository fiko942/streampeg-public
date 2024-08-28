import Database from "./Database";
import { v4 as uuidv4 } from 'uuid'
import moment from 'moment-timezone'
import Session from './Session'
import { Socket } from 'socket.io'
import { spawn, exec } from 'child_process'
import Storage from './Storage'
import { Op } from 'sequelize'
import * as os from 'os'
import Balance from './Balance'
import ping from 'ping'
import User from './User'
import validator from 'validator'
import path from 'path'
import fs from 'fs'

export default class Task {
    private database: Database
    private session: Session
    private connections: TaskConnection[]
    private user: User
    private storage: Storage
    private pricePerMinute: number
    private balance: Balance

    constructor({ database, session, storage, balance, user }: {
        database: Database,
        session: Session,
        storage: Storage,
        balance: Balance,
        user: User
    }) {
        this.database = database
        this.balance = balance
        this.storage = storage
        this.user = user
        this.pricePerMinute = 3.4722
        this.session = session
        this.connections = []
        
        if(!process.env.IS_DEVELOPMENT) {
            this.restartAllLiveTasks()
            this.pingCheckEveryMinute()
            this.decreaseBalanceRuntime()
            this.autoPutStat({every: 1.8e+6})
        }
        this.autoStopRuntime({delay: 7000})
    }

    
    private async autoStopRuntime({ delay }: {
        delay: number
    }): Promise<void> {
        while(true) {
            try {
                const res: any = await this.database.task.findAll({
                    where: {
                        statusKey: 'running'
                    },
                    attributes: ['alias']
                })
                const aliases = res.map((x: any) => x.alias)
                const now = moment().tz('Asia/Jakarta').unix()
                for(const alias of aliases) {
                    const detail = await this.detail(alias)
                    if(detail.statusKey === 'running' && detail.autoStopAt !== null) {
                        // Stop it
                        if(now > detail.autoStopAt) {
                            await this.stop(alias, 'Proses dihentikan secara terjadwal')
                        }
                    }
                }
            } catch(err) {}
            await new Promise(r => setTimeout(r, delay))
        }
    }

    private async autoPutStat({every}: { every: number }): Promise<void> {
        const refresh = async () => {
            const data = await this.getTotalDecimalTodayStat()
            const now = moment().tz('Asia/Jakarta').unix()
            await this.database.stats.create({
                at: now,
                runningTasks: data.tasks.running,
                stoppedTasks: data.tasks.stopped,
                pendingTasks: data.tasks.pending,
                users: data.users,
                deposit: data.deposit,
                decreasedSaldoByTasks: data.decreasedSaldoByTask
            })
        }

        try {
            await refresh()
        }catch(err) { console.error(err) }
        setInterval(refresh, every)
    }

    private pingSite(site: string, errorCallback: (errorMessage: string) => void): void {
        // Function to ping the site
        const pingFunction = () => {
            ping.promise.probe(site)
                .then((res: any) => {
                    if (!res.alive) {
                        errorCallback(`Ping to ${site} failed`);
                    } else {
                        if(parseInt(res.time) > 100) {
                            errorCallback('')
                        }
                    }
                })
                .catch((err: any) => {
                    errorCallback(`Error pinging ${site}: ${err.message}`);
                });
        };

        // Ping the site immediately, then every 3 seconds
        pingFunction();
        setInterval(pingFunction, 2000);
    }

    private async pingCheckEveryMinute() {
        this.pingSite('a.rtmp.youtube.com', async () => {
            const tasks: any = await this.database.task.findAll({
                order: [
                    ['created', 'ASC']
                ],
                where: {
                    pid: {
                        [Op.not]: null
                    },
                    statusKey: {
                        [Op.in]: ['running', 'pending']
                    }
                },
                attributes: ['alias']
            })
            for(const task of tasks) {
                this.restart(task.alias)
            }
        })
    }

    private async decreaseBalanceRuntime(): Promise<void> {
        while(true) {
            try {
                // Get all running tasks
                const tasks: any = await this.database.task.findAll({
                    where: { pid: { [Op.not]: null }, statusKey: 'running' },
                    attributes: ['userId', 'userEmail', 'alias']
                })

                let items: DecreaseBalanceItem[] = []
                for(const task of tasks) {
                    const i = items.findIndex(x => x.user.email === task.userEmail && x.user.id === task.userId)
                    if(i < 0) {
                        items.push({
                            user: { id: task.userId, email: task.userEmail },
                            count: 1,
                            taskAliases: [task.alias]
                        })
                    } else {
                        items[i].count++
                        items[i].taskAliases.push(task.alias)
                    }
                }

                for(const item of items) {
                    const decreaseAmount = this.pricePerMinute * item.count
                    await this.balance.put({
                        email: item.user.email,
                        id: item.user.id,
                        amount: decreaseAmount - decreaseAmount - decreaseAmount,
                        title: `${item.count} tugas berjalan`,
                        description: item.taskAliases.join(', '),
                        type: 'task_usage'
                    })
                }
            } catch(err) { console.error(err) }
            await new Promise(r => setTimeout(r, 60000)) // 1 minute
        }
    }

    private async restartAllLiveTasks(): Promise<void> {
        const tasks: any = await this.database.task.findAll({
            order: [
                ['created', 'ASC']
            ],
            where: {
                pid: {
                    [Op.not]: null
                },
                statusKey: {
                    [Op.in]: ['running', 'pending']
                }
            },
            attributes: ['alias']
        })
        for(const task of tasks) {
            this.spawnTask(task.alias)
        }
    }

    public async addConnection(session: string, socket: Socket): Promise<void> {
        const sessionDetail = await this.session.detail(session)
        this.connections.push({
            user: {
                id: sessionDetail.id,
                email: sessionDetail.email,
            },
            socket,
            session
        })

        // Get all items
        let itemsWhereClause: any = {
            userEmail: sessionDetail.email,
            userId: sessionDetail.id
        }
        // If is admin it returned all items
        const isDeveloper = await this.user.isDeveloper(sessionDetail.id)
        if(isDeveloper) { itemsWhereClause = {} }
        
        const res: any = await this.database.task.findAll({
            where: itemsWhereClause,
            order: [
                ['created', 'DESC']
            ],
            attributes: ['alias']
        })
        let _: TaskItem[] = []
        for(const r of res) {
            _.push(await this.detail(r.alias))
        }

        socket.emit('all-items', _)
    }

    public async removeConnection(socket: Socket): Promise<void> {
        this.connections = this.connections.filter(x => x.socket.id !== socket.id)
    }

    public async detail(alias: string): Promise<TaskItem> {
        const res: any = await this.database.task.findOne({ where: { alias } })
        if(!res) { throw new Error('Task was not found with alias: ' + alias) }
        const taskItem: TaskItem = {
            id: res.id,
            alias: res.alias,
            name: res.name,
            schedule: {
                enabled: res.scheduleEnabled,
                time: res.scheduleTime
            },
            file: {
                shuffle: res.fileShuffle,
                repeat: res.fileRepeat,
                aliases: JSON.parse(res.fileAliases),
                names: await this.storage.getFileNames(JSON.parse(res.fileAliases))
            },
            streamKey: res.streamKey,
            pid: res.pid,
            status: {
                color: res.statusColor,
                message: res.statusMessage,
                title: res.statusTitle,
            },
            statusKey: res.statusKey,
            created: res.created,
            user: {
                email: res.userEmail,
                id: res.userId,
            },
            currentLiveFile: res.currentLiveFile,
            currentLiveIndex: res.currentLiveIndex,
            infiniteLoop: res.infiniteLoop,
            platformKey: res.platformKey,
            platformUrl: res.platformUrl,
            autoStopAt: res.autoStopAt
        }
        return taskItem
    }

    public async create({ name, session, schedule, shuffleFile, aliases, streamKey, infiniteLoop, platformKey, platformUrl, autoStopAt }: {
        name: string,
        session: string,
        schedule: number | null,
        shuffleFile: boolean,
        aliases: string[],
        streamKey: string,
        infiniteLoop: boolean,
        platformUrl: string,
        platformKey: TaskPlatformKeys,
        autoStopAt: null | number
    }): Promise<void> {
        platformUrl = platformUrl.trim().split('?')[0]
        if(!validator.isURL(platformUrl, { protocols: ['rtmp', 'rtmps'] })) { throw new Error('Invalid platform url') }
        if(!platformUrl.endsWith('/')) {
            platformUrl+= '/'
        }
        // Validate autostop
        if(typeof autoStopAt !== 'number') { autoStopAt = null }

        const taskAlias = uuidv4()
        const now = moment().tz('Asia/Jakarta')
        const sessionDetail = await this.session.detail(session)
        await this.database.task.create({
            name,
            alias: taskAlias,
            scheduleEnabled: schedule !== null,
            scheduleTime: schedule,
            fileShuffle: shuffleFile,
            fileRepeat: 1,
            fileAliases: JSON.stringify(aliases),
            streamKey: streamKey,
            pid: null,
            statusColor: "orange",
            statusMessage: "Tugas berhasil dibuat",
            statusTitle: "Dibuat",
            statusKey: 'stopped',
            created: now.unix(),
            userId: sessionDetail.id,
            userEmail: sessionDetail.email,
            currentLiveFile: null,
            currentLiveIndex: 0,
            infiniteLoop,
            platformKey,
            platformUrl,
            autoStopAt
        })
        const detail = await this.detail(taskAlias)
        const connections = this.connections.filter(x => x.user.id === detail.user.id && x.user.email === detail.user.email)
        for(const connection of connections) {
            try {
                connection.socket.emit('new-task', detail)
            } catch(err) {}
        }
        this.spawnTask(taskAlias)
    }

    public async sendUpdatedTask(alias: string): Promise<void> {
        const detail = await this.detail(alias)
        const connections = this.connections.filter(x => x.user.id === detail.user.id && x.user.email === detail.user.email)
        for(const connection of connections) {
            try {
                connection.socket.emit('update-task', detail)
            } catch(err) {}
        }
    }

    private async taskCore(alias: string, file: string, onPid: any = () => {}): Promise<void> {
        const maxBufferSize = 200

        const task = await this.detail(alias)
        const streamUrl = `${task.platformUrl}${task.streamKey}`
        const filePath = await this.storage.absPath(file)
        const args: string[] = [
            '-re',
            '-stream_loop', '1',
            '-i', filePath,
            '-c:v', 'libx264',
            '-b:v', `${maxBufferSize / 1000}k`,
            '-maxrate', `${maxBufferSize / 1000}k`,
            '-bufsize', `${maxBufferSize / 1000}k`,
            '-preset', 'verifast',
            '-codec', 'copy',
            '-f', 'flv',
            '-g', '120',
            streamUrl
        ]
        console.log(args.join(' '))
        const process = spawn('ffmpeg', args, {
            stdio: 'inherit',
            detached: true
        })
        return new Promise(async (resolve) => {
            process.on('exit', (code, signal) => {
                if(code !== null) { console.error(`Process exited with code: ${code}`); resolve(); }
                if(signal !== null) { console.error(`Process was killed with signal: ${signal}`); resolve(); }
            })

            process.on('disconnect', () => resolve())
            process.on('error', err => { console.error(`Failed to start process: ${err.message}`); resolve(); })
            process.on('close', code => { console.error(`Process exited with code: ${code}`); resolve(); })
            process.on('disconnect', () => { console.error(`Parent process manually disconnected from the child process`); resolve(); })
            process.on('message', console.log)
            onPid(process.pid)
            // Update running state and send to main color
        })
    }

    private async waitUntilTaskScheduled(epoch: number, alias: string): Promise<void> {
        await this.database.task.update({
            statusKey: 'pending',
            statusTitle: "Menunggu Jadwal",
            statusMessage: "Menunggu tenggat waktu yang sudah terjadwal",
            statusColor: "orange"
        }, { where: { alias } })
        await this.sendUpdatedTask(alias)
        while(true) {
            const now = moment().tz('Asia/Jakarta').unix()
            if(now >= epoch)  { return }
            await new Promise(r => setTimeout(r, 8000)) // Check every 15 second
            const detail = await this.detail(alias)
            if(detail.statusKey === 'stopped') { throw new Error('Task has been stopped, wait event has been stopped') }
        }
    }

    private async isInfiniteLoop(alias: string): Promise<boolean> {
        const res: any = await this.database.task.findOne({ where: { alias }, attributes: ['infiniteLoop'] })
        if(!res) { return false }
        return res.infiniteLoop
    }

    public async spawnTask(alias: string): Promise<void> {
        try {
            let task = await this.detail(alias)
            if(task.schedule.enabled) {
                await this.waitUntilTaskScheduled(task.schedule.time as number, alias)
            }
            await this.database.task.update({ statusKey: 'running' }, { where: { alias } })
            await this.sendUpdatedTask(alias)
            // Prepare files array for going to live
            let fileAliases: string[] = task.file.aliases
            if(task.file.shuffle) { // shuffle
                fileAliases = [...Array(1)].flatMap(() => fileAliases).sort(() => Math.random() - 0.5);
            }

            do {
                try {
                    // Do it for live
                    const detail = await this.detail(alias)
                    const balance = await this.balance.get(detail.user.id)
                    if(balance < 0) {
                        await this.stop(alias)
                        await this.database.task.update({
                            statusMessage: "Saldo anda tidak cukup untuk menjalankan tugas live"
                        }, { where: { alias } })
                        await this.sendUpdatedTask(alias)
                        return
                    }
                    // Check if  user is banned
                    if(await this.user.isBanned(detail.user.id)) {
                        await this.stop(alias)
                        await this.database.task.update({
                            statusMessage: "Tugas diberhentikan karena akun anda tidak mendapatkan akses"
                        }, { where: { alias } })
                        await this.sendUpdatedTask(alias)
                        return
                    }
                    if(detail.statusKey === 'stopped') { return; }
                    const fileAlias = fileAliases[detail.currentLiveIndex]
                    if(typeof fileAlias === 'string') {
                        let _pid = null
                        await this.taskCore(alias, fileAlias, async (pid: any) => {
                            _pid = pid
                            await this.database.task.update({
                                pid,
                                statusColor: 'green',
                                statusMessage: "Streaming sedang berjalan",
                                statusTitle: "Berjalan",
                                statusKey: "running",
                                currentLiveFile: fileAlias,
                                currentLiveIndex: detail.currentLiveIndex,
                            }, { where: { alias } })
                            await this.sendUpdatedTask(alias)
                        })
                        if(_pid !== null) {
                            try {
                                await this.killProcess(_pid)
                            } catch(err) {}
                        }
                        await this.database.task.update({
                            currentLiveIndex: detail.currentLiveIndex + 1,
                            currentLiveFile: fileAliases[detail.currentLiveIndex + 1]
                        }, { where: { alias } })
                        task.currentLiveIndex++
                        await this.sendUpdatedTask(alias)
                    } else {
                        await this.database.task.update({
                            currentLiveIndex: 0
                        }, { where: { alias }})
                        await this.sendUpdatedTask(alias)
                    }
                } catch(err) {}
            } while(await this.isInfiniteLoop(alias))
            if(!(await this.isInfiniteLoop(alias))) {
                await this.database.task.update({
                    statusKey: "stopped",
                    statusTitle: "Berhenti",
                    statusMessage: "Streaming berhenti karena proses live sudah selesai",
                    statusColor: 'red',
                    pid: null
                }, { where: { alias }})
                await this.sendUpdatedTask(alias)
            }
        } catch(err: any) {
            const detail = await this.detail(alias)
            try {
                if(detail.pid) { await this.killProcess(detail.pid) }
            } catch(er) {}
            await this.database.task.update({
                statusKey: "stopped",
                statusTitle: "Error",
                statusMessage: `${err.message ? err.message : err}`,
                statusColor: 'red',
                pid: null
            }, { where: { alias } })
            await this.sendUpdatedTask(alias)
        }
    }

    private killProcess(pid: number): Promise<void> {
        return new Promise((resolve, reject) => {
            const platform = os.platform();

            let command: string;

            if (platform === 'win32') {
                // Windows uses 'taskkill' command
                command = `taskkill /PID ${pid} /F`;
            } else {
                // Unix-like systems use 'kill' command
                command = `kill -9 ${pid}`;
            }

            exec(command, (error: any, stdout: any, stderr: any) => {
                if (error) {
                    reject(`Error killing process: ${stderr}`);
                } else {
                    resolve();
                }
            });
        });
    }

    public async stop(alias: string, message = 'Proses live dihentikan oleh pengguna'): Promise<void> {
        const detail = await this.detail(alias)
        try {
            if(detail.pid === null) { throw new Error('Process has been killed in before that') }
            await this.killProcess(detail.pid)
        } catch(err: any) { console.error(err.message || err) }

        // Update as stopped
        await this.database.task.update({
            statusKey: 'stopped',
            statusTitle: "Berhenti",
            statusMessage: message,
            statusColor: 'red',
            pid: null
        }, { where: { alias } })
        await this.sendUpdatedTask(alias)
    }

    public async start(alias: string): Promise<void> {
        const detail = await this.detail(alias)
        if(detail.statusKey !== 'stopped') {
            throw new Error('Tugas sedang berjalan')
        }
        await this.database.task.update({ statusKey: 'running' }, { where: { alias } })
        this.spawnTask(alias)
    }

    public async restart(alias: string): Promise<void> {
        const detail = await this.detail(alias)
        if(detail.statusKey !== 'stopped') { return }
        await this.stop(alias)
        await this.database.task.update({
            statusKey: "restarting",
            statusTitle: "Merestart",
            statusMessage: 'Sedang melakukan restart',
            pid: null,
            currentLiveFile: null,
            currentLiveIndex: 0,
        }, { where: { alias } })
        await this.sendUpdatedTask(alias)

        await new Promise(r => setTimeout(r, 5000))
        await this.spawnTask(alias)
    }

    public async remove(alias: string, session: string): Promise<void> {
        const task = await this.detail(alias)
        const sess = await this.session.detail(session)

        if(task.user.id !== sess.id || task.user.email !== sess.email) { throw new Error('Akses ditolak') }
        await this.database.task.destroy({
            where: { alias }
        })
    }

    public async getTotalDecimalTodayStat(): Promise<TodayDecimalStat> {
        const start = moment().tz('Asia/Jakarta').startOf('day').unix()
        const end = moment().tz('Asia/Jakarta').endOf('day').unix()

        const runningTasks = await this.database.task.count({  where: { pid: { [Op.not]: null }, statusKey: 'running' }  })
        const stoppedTasks = await this.database.task.count({  where: { pid: null, statusKey: 'stopped' }  })
        const pendingTasks = await this.database.task.count({  where: { pid: null, statusKey: 'pending' }  })
        const usersCount = await this.database.user.count()
        // Get the all deposit amount
        let deposit: number = 0
        const transactions: any = await this.database.transaction.findAll({
            where: {
                created: {
                    [Op.between]: [start, end],
                },
                status: 'success'
            },
            attributes: ['amount']
        })
        for(const transaction of transactions) {
            deposit+= transaction.amount
        }
        // get decreased saldo by tasks
        let decreasedSaldo: number = 0
        const histories: any = await this.database.balanceHistory.findAll({
            where: { at: { [Op.between]: [start, end] } },
            attributes: ['change']
        })
        for(const history of histories) {
            decreasedSaldo+= history.change
        }
        decreasedSaldo = decreasedSaldo - decreasedSaldo - decreasedSaldo

        return {
            tasks: {
                running: runningTasks,
                pending: pendingTasks,
                stopped: stoppedTasks
            },
            users: usersCount,
            deposit: deposit,
            decreasedSaldoByTask: decreasedSaldo
        }
    }
}