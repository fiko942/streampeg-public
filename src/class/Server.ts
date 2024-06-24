import express, { Application } from 'express'
import controller from '../controller'
import Encryption from './Encryption'
import User from './User'
import Database from './Database'
import Session from './Session'
import Auth from './Auth'
import cors from 'cors'
import BodyParser from 'body-parser'
import bodyParser from 'body-parser'
import Storage from './Storage'
import multer, {Multer} from 'multer'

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
    
    constructor(port: number, {
        auth, session, encryption, user, database, storage
    }: { 
        auth: Auth,
        session: Session,
        encryption: Encryption,
        user: User,
        database: Database,
        storage: Storage
     }) {
        this.port = port
        this.app = null
        this.auth = auth
        this.session = session
        this.encryption = encryption
        this.user = user
        this.database = database
        this.storage = storage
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
    }

    public async start(): Promise<void> {
        if(this.app) { throw new Error('Application is already started!') }
        this.app = express()
        this.app.use(cors())
        this.app.use(bodyParser({limit: '3000mb', extended: true})) // post max size 3gb
        if(this.app) { this.app.listen(this.port, () => console.log(`Application is listening on port: ${this.port} 🎉🎉`)) }
        this.prepareRoute(this.app)
    }
}