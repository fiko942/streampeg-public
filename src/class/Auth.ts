import Database from "./Database";
import Encryption from "./Encryption";
import Session from "./Session";
import User from "./User";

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
}