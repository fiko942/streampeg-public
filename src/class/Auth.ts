import Database from "./Database";
import Encryption from "./Encryption";
import Session from "./Session";
import User from "./User";
import moment from 'moment-timezone'
import { v4 as uuidv4 } from 'uuid'
import Email from "./Email";
import Storage from "./Storage";
import Balance from './Balance'
import { Response } from "express";
import queryString from 'query-string'
import fetch from 'node-fetch'

export default class Auth {
    private database: Database
    private user: User
    private encryption: Encryption
    private session: Session
    private email: Email
    private storage: Storage
    private balance: Balance

    constructor({ database, user, encryption, session, email, storage, balance }: {
        database: Database,
        user: User,
        encryption: Encryption,
        balance: Balance,
        session: Session,
        email: Email,
        storage: Storage
    }) {
        this.database = database
        this.user = user
        this.session = session
        this.storage = storage
        this.email = email
        this.encryption = encryption
        this.balance = balance
    }

    public async googleCallback(code: string): Promise<string> {
        const tokenParams = {
            code,
            client_id: process.env.GOOGLE_OAUTH_CLIENTID,
            client_secret: process.env.GOOGLE_OAUTH_SECRET,
            redirect_uri: `${process.env.BACKEND_URL}/auth/g-callback`,
            grant_type: 'authorization_code'
        }
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: queryString.stringify(tokenParams),
        });
        const data: any = await response.json()
        const accessToken = data.access_token

        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v1/userinfo?alt=json', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });
      
        const userInfo: any = await userInfoResponse.json();
        const { email, name } = userInfo;
        const exists = await this.user.exists(email, 'email')
        if(!exists) {
            const now = moment().tz('Asia/Jakarta')
            await this.database.user.create({
                name,
                email,
                emailVerified: true,
                banned: false,
                created: now.unix(),
                password: null,
                alias: null,
                ip: null,
                balance: 0,
                isDeveloper: false
            })
            const detail = await this.user.detail(email, 'email')
            if(email.includes('@gmail.com')) {
                await this.balance.put({email, id: parseInt(detail.id), amount: 15000, 
                    title: "Bonus saldo",
                    description: "Bonus saldo, silahkan dimanfaatkan sebaik baiknya untuk melakukan trial",
                    type: 'topup'
                })
                await this.storage.setLimit(parseInt(detail.id), 150)
            }
        }
        const session = await this.session.generate(email)
        return session
    }

    public async google(res: Response): Promise<void> {
        const scopes = ['profile', 'email']
        const queryParams = queryString.stringify({
            client_id: process.env.GOOGLE_OAUTH_CLIENTID,
            redirect_uri: `${process.env.BACKEND_URL}/auth/g-callback`,
            response_type: 'code',
            scope: scopes.join(' ')
        })
        const authUrl = `https://accounts.google.com/o/oauth2/auth?${queryParams}`;
        res.redirect(authUrl)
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
        const u: any = await this.database.user.create({
            email,
            password: this.encryption.encrypt(password),
            name: email.split('@')[0],
            emailVerified: false,
            banned: false,
            created: now,
            alias: null,
            ip: null,
            balance: 0
        })
        await this.user.sentMailVerification(email)
        await this.storage.setLimit(u.id, 0)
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
        const user = await this.user.detail(res.email, 'email')
        const realPersons: string[] = ['@gmail.com']
        const i = realPersons.findIndex(x => user.email.includes(x))
        if(i>=0) {
            await this.storage.setLimit(parseInt(user.id), 150)
            await this.balance.put({
                email: user.email,
                id: parseInt(user.id),
                amount: 15000,
                type: 'topup',
                title: "Bonus pendaftaran",
                description: "Bonus pendaftaran, karena terdeteksi bukan spam ataupun bot, silahkan gunakan saldo ini untuk melakukan trial / demo dengan sebaik baiknya"
            })
        }
    }

    public async forgotPassword(email: string): Promise<void> {
        email = email.toLowerCase().trim()
        // Cek apakah terdaftar
        const detail = await this.user.detail(email, 'email')
        if(!detail) { throw new Error('Akun tidak ditemukan') }
        if(detail.banned) { throw new Error('Akun anda dinonaktifkan') }
        if(!detail.emailVerified) { throw new Error('Akun anda belum teraktivasi') }

        // Generate reset password token
        const now = moment().tz('Asia/Jakarta').unix()
        const hash = uuidv4()
        await this.database.emailResetPasswordToken.create({
            created: now,
            expired: now + 1800,
            email: email,
            hash
        })

        // Kirim email
        const url = `${process.env.FRONTEND_URL}/reset-password?c=${now}&h=${hash}`
        const msg = 
`Kami telah menerima permintaan ubah password Anda. Untuk melanjutkan klik link dibawah ini.

Ketentuan: 
        ‣ Link akan expired setelah 30 menit sejak pesan dikirim
        
Link: ${url}`
        await this.email.sent(email, 'Ubah Password', msg)
    }

    public async getResetPassTokenDetail(created: number, hash: string): Promise<ResetPassDetail> {
        const res: any = await this.database.emailResetPasswordToken.findOne({
            where: { created, hash }
        })
        if(!res) { throw new Error('INVALID_TOKEN') }
        const now = moment().tz("Asia/Jakarta").unix()
        const expired = res.expired
        if(now > expired) { throw new Error('EXPIRED_TOKEN') }
        return {
            email: res.email
        }
    }

    public async resetPassword({ password, created, hash }: {
        password: string,
        created: string,
        hash: string
    }): Promise<void> {
        const newPassword = atob(password).trim()
        if(newPassword.length < 1) { throw new Error('Password terlalu pendek') }
        const now = moment().tz('Asia/Jakarta').unix()
        const res: any = await this.database.emailResetPasswordToken.findOne({
            where: { hash, created }
        })
        if(!res) { throw new Error('INVALID_TOKEN') }
        if(now > res.expired) { throw new Error('EXPIRED_TOKEN') }
        const user = await this.user.detail(res.email,'email')
        await this.database.user.update({
            password: this.encryption.encrypt(newPassword)
        }, {
            where: {
                id: user.id
            }
        })
        // Remove all session from current user
        await this.database.session.destroy({
            where: { userEmail: user.email }
        })
        // Remove token
        await this.database.emailResetPasswordToken.destroy({
            where: { created, hash }
        })
    }
}