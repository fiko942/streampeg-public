import Database from "./Database";
import Encryption from "./Encryption";
import Session from "./Session";
import User from "./User";
import moment from 'moment-timezone'

export default class Auth {
    private database: Database
    private user: User
    private encryption: Encryption
    private session: Session

    constructor({ database, user, encryption, session }: {
        database: Database,
        user: User,
        encryption: Encryption,
        session: Session
    }) {
        this.database = database
        this.user = user
        this.session = session
        this.encryption = encryption
    }

    async login(email: string, password: string): Promise<string> {
        email = email.trim().toLowerCase()
        const user = await this.user.detail(email, 'email')
        if (!user.password) { throw new Error('Akun anda tidak bisa login menggunakan metode ini') }
        const pass = this.encryption.decrypt(user.password)
        if (pass !== password) { throw new Error('Kata sandi yang anda masukkan salah') }
        if (user.banned) { throw new Error("Akunmu dinonaktifkan") }
        if (!user.emailVerified) { throw new Error("Akunmu belum terverifikasi, silahkan verifikasi terlebih dahulu") }
        const hash = await this.session.generate(user.email)
        return hash
    }

    async register(email: string, password: string): Promise<void> {
        email = email.trim().toLowerCase()
        if(password.trim().length < 3) { throw new Error('Password terlalu pendek') }
        // Cek apakah email sudah ada
        const exists = await this.user.exists(email, 'email')
        if(exists) { throw new Error('Email sudah terdaftar') }
        password = password.trim()
        const now = moment().tz('Asia/Jakarta').unix()
        await this.user.sentMailVerification(email)
        await this.database.user.create({
            email,
            password: this.encryption.encrypt(password),
            name: email.split('@')[0],
            emailVerified: false,
            banned: false,
            created: now,
            alias: null,
            ip: null
        })
    }

    public async emailVerification(created: string, hash: string): Promise<void> {
        const res: any = await this.database.emailVerificationCode.findOne({
            where: {
                created,
                hash
            }
        })
        const now = moment().tz('Asia/Jakarta').unix()
        if(!res) { throw new Error('Kode tidak valid') }
        if(res.expired < now) { throw new Error('Kode telah kadaluarsa') }
        await this.database.user.update({
            emailVerified: true
        }, {
            where: {
                email: res.email
            }
        })
        await this.database.emailVerificationCode.destroy({
            where: { email: res.email }
        })
    }
}