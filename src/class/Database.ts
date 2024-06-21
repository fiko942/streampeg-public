import sequelize, { DataTypes, Model, ModelCtor, Sequelize } from "sequelize";

export default class Database {
    public user: ModelCtor<Model<any, any>>
    public session: ModelCtor<Model<any, any>>
    public emailVerificationCode: ModelCtor<Model<any, any>>
    public emailResetPasswordToken: ModelCtor<Model<any, any>>
    public files: ModelCtor<Model<any, any>>
    public userLimitStorage: ModelCtor<Model<any, any>>
    private sequelize: Sequelize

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
                max: 3,
                min: 0,
                acquire: 30000,
                idle: 10000
            },
            retry: {
                max: 1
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
            ip: DataTypes.STRING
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
                defaultValue: 'home' // home, trash, storage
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

        this.init()
    }

    private init(): void {
        const tables = [
            this.user,
            this.session,
            this.emailVerificationCode,
            this.emailResetPasswordToken,
            this.files,
            this.userLimitStorage
        ]
        this.sequelize.sync().then(() => {
            console.log("Database synced!")
            tables.map((table) => {
                table.sync().then(() => {
                    console.log('Synced: ' + table.name)
                })
            })
        })
    }
}