import Database from "./Database";

export default class User {
    private database: Database
    constructor({ database }: {
        database: Database
    }) {
        this.database = database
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
            ip: res.ip
        }
    }
}