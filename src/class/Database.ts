import sequelize, { DataTypes, Model, ModelCtor, Sequelize } from "sequelize";
import session from "../controller/session";

export default class Database {
    public user: ModelCtor<Model<any, any>>
    public session: ModelCtor<Model<any, any>>
    public emailVerificationCode: ModelCtor<Model<any, any>>
    public emailResetPasswordToken: ModelCtor<Model<any, any>>
    public files: ModelCtor<Model<any, any>>
    public userLimitStorage: ModelCtor<Model<any, any>>
    public task: ModelCtor<Model<any, any>>
    public balanceHistory: ModelCtor<Model<any, any>>
    private sequelize: Sequelize
    public transaction: ModelCtor<Model<any, any>>
    public performance: ModelCtor<Model<any, any>>
    public stats: ModelCtor<Model<any, any>>
    public apiKeys: ModelCtor<Model<any, any>>
    public apiCallsHistory: ModelCtor<Model<any, any>>

    constructor() {  
        this.sequelize = new Sequelize({
            host: process.env.DB_HOST,
            username: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            ssl: true,
            dialect: 'mysql',
            logging: (sql: any, timing: any) => {
                return
            },
            pool: {
                max: 50,
                min: 0,
                acquire: 30000,
                idle: 10000
            },
            retry: {
                max: 40
            }
        })

        this.emailVerificationCode = this.sequelize.define('emailVerificationCode', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            email: DataTypes.STRING,
            created: DataTypes.BIGINT,
            expired: DataTypes.BIGINT,
            hash: DataTypes.TEXT('long')
        })

        this.session = this.sequelize.define("session", {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            hash: DataTypes.STRING(200),
            created: DataTypes.BIGINT,
            userId: DataTypes.BIGINT,
            userEmail: DataTypes.STRING,
            lastAccessed: DataTypes.BIGINT,
            userAgent: DataTypes.STRING,
            ip: DataTypes.STRING
        })

        this.user = this.sequelize.define('user', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            name: DataTypes.STRING(255),
            email: DataTypes.STRING(255),
            emailVerified: DataTypes.BOOLEAN,
            banned: DataTypes.BOOLEAN,
            timezone: {
                type: DataTypes.STRING,
                defaultValue: "Asia/Jakarta"
            },
            created: DataTypes.BIGINT,
            password: DataTypes.TEXT('long'),
            alias: DataTypes.STRING,
            ip: DataTypes.STRING,
            balance: {
                type: DataTypes.DOUBLE,
                defaultValue: 0
            },
            isDeveloper: {
                type: DataTypes.BOOLEAN,
                defaultValue: false
            }
        })
        
        this.emailResetPasswordToken = this.sequelize.define('emailResetPasswordToken', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            email: DataTypes.STRING,
            created: DataTypes.BIGINT,
            expired: DataTypes.BIGINT,
            hash: DataTypes.TEXT('long')
        })

        this.files = this.sequelize.define('files', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            originalName: DataTypes.STRING,
            localPath: DataTypes.STRING,
            bytesSize: DataTypes.BIGINT,
            created: DataTypes.BIGINT,
            userId: DataTypes.INTEGER,
            userEmail: DataTypes.STRING,
            mimeType: DataTypes.STRING,
            alias: DataTypes.TEXT('long'),
            aliasShare: DataTypes.TEXT('long'),
            publicAccess: DataTypes.BOOLEAN,
            folder: {
                type: DataTypes.STRING,
                defaultValue: 'my_drive' // my_drive, trash
            }
        })

        this.userLimitStorage = this.sequelize.define('userLimitStorage', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            bytesLimit: DataTypes.BIGINT,
            userId: DataTypes.INTEGER,
        })

        this.task = this.sequelize.define('task', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            name: DataTypes.STRING(255),
            alias: DataTypes.STRING,
            scheduleEnabled: DataTypes.BOOLEAN,
            scheduleTime: DataTypes.BIGINT,
            fileShuffle: DataTypes.BOOLEAN,
            fileRepeat: DataTypes.INTEGER,
            fileAliases: DataTypes.TEXT('long'),
            streamKey: DataTypes.STRING,
            pid: DataTypes.BIGINT,
            statusColor: DataTypes.STRING,
            statusMessage: DataTypes.STRING,
            statusTitle: DataTypes.STRING,
            statusKey: DataTypes.STRING,
            created: DataTypes.BIGINT,
            userId: DataTypes.BIGINT,
            userEmail: DataTypes.STRING,
            currentLiveFile: DataTypes.STRING,
            currentLiveIndex: DataTypes.INTEGER,
            infiniteLoop: DataTypes.BOOLEAN,
            platformUrl: DataTypes.STRING,
            platformKey: DataTypes.STRING,
            autoStopAt: DataTypes.BIGINT
        })

        this.balanceHistory = this.sequelize.define('balanceHistory', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            change: DataTypes.DOUBLE,
            afterUpdated: DataTypes.DOUBLE,
            userId: DataTypes.INTEGER,
            userEmail: DataTypes.STRING,
            title: DataTypes.STRING,
            description: DataTypes.TEXT('long'),
            at: DataTypes.BIGINT,
            type: DataTypes.STRING
        })
        
        this.transaction = this.sequelize.define('transaction', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            alias: DataTypes.STRING,
            userEmail: DataTypes.STRING,
            userId: DataTypes.INTEGER,
            status: DataTypes.STRING,
            created: DataTypes.BIGINT,
            amount: DataTypes.FLOAT,
            userName: DataTypes.STRING,
            token: DataTypes.STRING,
            redirectUrl: DataTypes.STRING
        })

        this.performance = this.sequelize.define('performance', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            at: DataTypes.BIGINT,
            usedCpu: DataTypes.FLOAT,
            totalMemory: DataTypes.BIGINT,
            usedMemory: DataTypes.BIGINT,
            percentageUsedMemory: DataTypes.FLOAT,
            networkUsage: DataTypes.BIGINT,
            diskUsage: DataTypes.BIGINT,
            diskTotal: DataTypes.BIGINT
        })

        this.stats = this.sequelize.define('stats', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            at: DataTypes.BIGINT,
            runningTasks: DataTypes.BIGINT,
            pendingTasks: DataTypes.BIGINT,
            stoppedTasks: DataTypes.BIGINT,
            users: DataTypes.BIGINT,
            deposit: DataTypes.FLOAT,
            decreasedSaldoByTasks: DataTypes.FLOAT
        })

        this.apiKeys = this.sequelize.define('apiKeys', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            userId: DataTypes.INTEGER,
            secretKey: DataTypes.STRING,
            created: DataTypes.BIGINT,
            label: DataTypes.STRING,
            active: DataTypes.BOOLEAN,
            limitPerdays: {
                type: DataTypes.BIGINT,
                defaultValue: 10000
            }
        })

        this.apiCallsHistory = this.sequelize.define('apiCallsHistory', {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            secretKey: DataTypes.STRING,
            userId: DataTypes.INTEGER,
            at: DataTypes.BIGINT,
            statusCode: DataTypes.INTEGER,
            headers: DataTypes.TEXT('long'),
            path: DataTypes.STRING,
            method: DataTypes.STRING,
            payload: DataTypes.TEXT('long'),
            alias: DataTypes.STRING,
            secretId: DataTypes.INTEGER
        })

        this.init()
    }

    private init(): void {
        const tables = [
            this.user,
            this.session,
            this.emailVerificationCode,
            this.emailResetPasswordToken,
            this.files,
            this.userLimitStorage,
            this.task,
            this.balanceHistory,
            this.transaction,
            this.performance,
            this.stats,
            this.apiKeys,
            this.apiCallsHistory
        ]

        this.sequelize.sync().then(() => {
            tables.map((table) => {
                table.sync().then(() => {
                    console.log('Synced: ' + table.name)
                })
            })
        })
    }
}