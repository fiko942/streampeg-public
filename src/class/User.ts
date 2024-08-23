import Database from "./Database";
import Email from "./Email";
import moment from 'moment-timezone'
import crypto from 'crypto'
import Session from './Session'

export default class User {
    private database: Database
    private email: Email
    private session: Session
    
    constructor({ database, email, session }: {
        database: Database,
        email: Email,
        session: Session
    }) {
        this.database = database
        this.email = email
        this.session = session
    }

     /**
     * Checks whether a user with the given ID is a developer.
     *
     * @param {number} id - The ID of the user to check.
     * @return {Promise<boolean>} A promise that resolves to true if the user is a developer, false otherwise.
     */
    public async isDeveloper(id: number): Promise<boolean> {
        const res: any = await this.database.user.findOne({
            where: { id },
            attributes: ['isDeveloper']
        })
        if(!res) { throw new Error(`User with id ${id} was not found!`) }
        return res.isDeveloper
    }

    public async exists(search: any, type: "email" | "id"): Promise<boolean> {
        if(type === 'email') {
            const count = await this.database.user.count({
                where: { email: search }
            })
            return count > 0
        }
        const count = await this.database.user.count({ where: { id: search } })
        return count > 0
    }

    public async isBanned(id: number): Promise<boolean> {
        const res: any = await this.database.user.findOne({
            where: { id },
            attributes: ['banned']
        })
        return res.banned
    }

    public async sentMailVerification(userEmail: string): Promise<void> {
        const detail = await this.detail(userEmail, 'email')
        if(detail.banned) { throw new Error('Akun dinonaktifkan') }
        if(detail.emailVerified) { throw new Error('Akun sudah terverifikasi') }
        const now = moment().tz('Asia/Jakarta').unix()

        // Kirim ulang link verifikasi hanya berlaku 1 menit paling cepat validasi
        const resEmailVerify: any = await this.database.emailVerificationCode.findOne({
            order: [
                ['created', 'DESC']
            ],
            where: { email: detail.email }
        })
        if(resEmailVerify && resEmailVerify.created + 60 > now) {
            throw new Error('Kirim ulang link verifikasi hanya berlaku 1 menit setelah kode terkirim ke email anda, silahkan coba lagi beberapa saat')
        }
        // Akhir dari validasi kirim ulang link verifikasi


        const hash = crypto.randomUUID()
        const verificationLink = `${process.env.BACKEND_URL}/auth/emailVerification?c=${now}&h=${hash}`
        const msg = 
`Verifikasi akun anda menggunakan link dibawah ini.
Perlu diperhatikan bahwa link akan expired 30 menit setelah pesan ini dikirim dan jangan berikan link dibawah kepada siapapun, Terimakasih telah bergabung bersama kami.

Link Verifikasi: ${verificationLink}`
        await this.email.sent(detail.email, 'Verifikasi Akun Anda', msg)
        await this.database.emailVerificationCode.create({
            email: detail.email,
            created: now,
            expired: now + 1800,
            hash
        })
    }

    public async detail(search: any, type: "email" | "id"): Promise<UserDetail> {
        const where = type === 'email' ? { email: search } : { id: search }
        const res: any = await this.database.user.findOne({
            where
        })
        if(!res) { throw new Error('Akun tidak ditemukan: ' + search) }
        return {
            id: res.id,
            email: res.email,
            emailVerified: res.emailVerified,
            banned: res.banned,
            created: res.created,
            timezone: res.timezone,
            password: res.password,
            alias: res.alias,
            ip: res.ip,
            balance: res.balance,
            isDeveloper: res.isDeveloper,
            name: res.name
        }
    }

    public async profile(session: string): Promise<UserProfile> {
        const detail = await this.session.detail(session)
        const userDetail = await this.detail(detail.id, 'id')
        return {
            name: userDetail.name,
            email: userDetail.email,
            created: userDetail.created,
            balance: userDetail.balance,
            status: userDetail.isDeveloper ? 4004 : 4003
        }
    }
}