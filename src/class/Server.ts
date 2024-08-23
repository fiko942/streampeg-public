import express, { Application, Request, Response } from 'express'
import controller from '../controller'
import Encryption from './Encryption'
import User from './User'
import Database from './Database'
import Session from './Session'
import Auth from './Auth'
import cors from 'cors'
import bodyParser from 'body-parser'
import Storage from './Storage'
import multer, {Multer} from 'multer'
import Task from './Task'
import { createServer } from 'http'
import { Server as SocketServer } from 'socket.io'
import Balance from './Balance'
import path from 'path'
import fs from 'fs'
import Device from './Device'
import Api from './Api'

const storage = multer.memoryStorage()
const upload = multer({
    storage
})

export default class Server {
    private port: number
    private app: Application | null
    private auth: Auth
    private session: Session
    private encryption: Encryption
    private user: User
    private database: Database
    private storage: Storage
    private task: Task
    private balance: Balance
    private frontendRootPath: string;
    private frontendIndex: string
    private device: Device
    private api: Api
    
    constructor(port: number, {
        auth, session, encryption, user, database, storage, task, balance, device, api
    }: { 
        auth: Auth,
        session: Session,
        encryption: Encryption,
        task: Task,
        user: User,
        api: Api,
        database: Database,
        storage: Storage,
        balance: Balance,
        device: Device
     }) {
        this.port = port
        this.app = null
        this.device = device
        this.balance = balance
        this.auth = auth
        this.session = session
        this.encryption = encryption
        this.user = user
        this.database = database
        this.storage = storage
        this.task = task
        this.api = api
        this.frontendRootPath = path.join(__dirname, '../frontend_bundled')
        this.frontendIndex = path.join(this.frontendRootPath, 'index.html')
    }

    private renderFrontend(req: Request, res: Response): void {
        const target = path.join(this.frontendRootPath, req.path)
        if(fs.existsSync(target) && fs.statSync(target).isFile()) {
            res.sendFile(target)
        } else {
            res.sendFile(this.frontendIndex)
        }
    }
    
    private prepareRoute(app: Application): void {
        app.post('/auth/login', (req, res) => controller.auth.login(req, res, this.auth))
        app.post('/auth/register', (req, res) => controller.auth.register(req, res, this.auth))
        app.get('/auth/emailVerification', (req, res) => controller.auth.emailVerification(req, res, this.auth))
        app.post('/session/isValid', (req, res) => controller.session.isValid(req, res, this.session))
        app.post('/auth/forgotPassword', (req, res) => controller.auth.forgotPassword(req, res, this.auth))
        app.post('/auth/getResetPassTokenDetail', (req, res) => controller.auth.getResetPassTokenDetail(req, res, this.auth))
        app.post('/auth/resetPassword', (req, res) => controller.auth.resetPassword(req, res, this.auth))
        app.post('/storage/uploadFile', upload.single('file'), (req, res) => controller.storage.uploadFile(req, res, this.storage))
        app.get('/storage/stats', (req, res) => controller.storage.stats(req, res, this.storage))
        app.post('/storage/files/:folder', (req, res) => controller.storage.files(req, res, this.storage))
        app.get('/storage/preview/:alias', (req, res) => controller.storage.preview(req, res, this.storage))
        app.get('/storage/download/:alias', (req, res) => controller.storage.download(req, res, this.storage))
        app.post('/storage/shareDetail', (req, res) => controller.storage.shareDetail(req, res, this.storage))
        app.post('/storage/changePublicAccess', (req, res) => controller.storage.changePublicAccess(req, res, this.storage))
        app.get('/storage/dl', (req, res) => controller.storage.dl(req, res, this.storage))
        app.post('/storage/fileInformation', (req, res) => controller.storage.fileInformation(req, res, this.storage))
        app.post('/storage/changeFolder', (req, res) => controller.storage.changeFolder(req, res, this.storage))
        app.post('/storage/remove', (req, res) => controller.storage.remove(req, res, this.storage))
        app.post('/storage/emptyTrash', (req, res) => controller.storage.emptyTrash(req, res, this.storage))
        app.post('/storage/typedFiles', (req, res) => controller.storage.typedFiles(req, res, this.storage))
        app.post('/task/create', (req, res) => controller.task.create(req, res, this.task))
        app.post('/task/stop', (req, res) => controller.task.stop(req, res, this.task))
        app.post('/task/start', (req, res) => controller.task.start(req, res, this.task))
        app.post('/task/restart', (req, res) => controller.task.restart(req, res, this.task))
        app.post('/task/remove', (req, res) => controller.task.remove(req, res, this.task))
        app.get('/session/userDashboardData', (req, res) => controller.session.userDashboardData(req, res, this.session))
        app.post('/balance/transactionHistory', (req, res) => controller.balance.transactionHistory(req, res, this.balance))
        app.post('/balance/deposit', (req, res) => controller.balance.deposit(req, res, this.balance))
        app.get('/balance/transactions', (req, res) => controller.balance.transactions(req, res, this.balance))
        app.post('/balance/cancelTransaction', (req, res) => controller.balance.cancelTransaction(req, res, this.balance))
        app.post('/balance/removeTransaction', (req, res) => controller.balance.removeTransaction(req, res, this.balance))
        app.post('/balance/midtransNotification', (req, res) => controller.balance.midtransNotification(req, res, this.balance))
        app.post('/user/profile', (req, res) => controller.user.profile(req, res, this.user))
        app.get('/device/performanceReports', (req, res) => controller.device.performanceReports(req, res, this.device))
        app.get('/task/getTotalDecimalTodayStat', (req,res) => controller.task.getTotalDecimalTodayStat(req, res, this.task))
        app.get('/auth/google', (req, res) => controller.auth.google(req, res, this.auth))
        app.get('/auth/g-callback', (req, res) => controller.auth.googleCallback(req, res, this.auth))
        app.get('/balance/get', (req, res) => controller.balance.get(req, res, this.balance, this.session))
        app.post('/api/create', (req, res) => controller.api.create(req, res, this.session, this.api))
        app.get('/api/list', (req, res) => controller.api.list(req, res, this.api, this.session))
        app.post('/api/reset', (req, res) => controller.api.reset(req, res, this.api, this.session))
        app.post('/api/set-active', (req, res) => controller.api.setActive(req, res, this.session, this.api))
        app.get('/api/test', (req, res) => controller.api.test(req, res, this.api))
        app.get('/api/taskStats', (req, res) => controller.api.taskStats(req, res, this.api))
        app.get('/api/balance', (req, res) => controller.api.balance(req, res, this.api))
        app.get('/api/files', (req, res) => controller.api.files(req, res, this.api))
        app.post('/api/removeFile', (req, res) => controller.api.removeFile(req, res, this.api))
        app.get('/api/tasks', (req, res) => controller.api.tasks(req, res, this.api))
        app.post('/api/createTask', (req, res) => controller.api.createTask(req, res, this.api))
        app.post('/api/uploadFile', upload.single('file'), (req, res) => controller.api.uploadFile(req, res, this.api))
        app.post('/api/changeTaskState', (req, res) => controller.api.changeTaskState(req, res, this.api))
        app.post('/api/removeTask', (req, res) => controller.api.removeTask(req, res, this.api))
        app.get('/api/storageStats', (req, res) => controller.api.storageStats(req, res, this.api))
        app.get('/user/isDeveloper', (req, res) => controller.user.isDeveloper(req, res, this.user, this.session))

        app.get('*', (req, res) => this.renderFrontend(req, res))
    }

    public async start(): Promise<void> {
        if(this.app) { throw new Error('Application is already started!') }
        this.app = express()
        this.app.use(cors())
        this.app.use(bodyParser({limit: '4000mb', extended: true})) // post max size 4gb
        this.app.use(this.api.catchMiddleware.bind(this.api))

        const httpServer = createServer(this.app)
        const io = new SocketServer(httpServer, {
            cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] },
        })
        io.attach(httpServer)

        io.on('connect', async (socket) => {
            const session = socket.handshake.auth.session
            const type = socket.handshake.auth.type
            if(type === 'task-list-page') {
                try {
                    await this.task.addConnection(session, socket)
                } catch(err: any) { console.error(err.message || err) }
            }

            socket.once('disconnect', () => {
                this.task.removeConnection(socket)
            })
        })

        httpServer.listen(this.port, () => { console.log(`Listening on port: ${this.port} 🎉🎉`) })
        this.prepareRoute(this.app)
    }
}