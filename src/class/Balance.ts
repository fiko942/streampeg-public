import Database from './Database'
import moment from 'moment-timezone'

export default class Balance {
    private database: Database

    constructor({ database }: {
        database: Database
    }) {
        this.database = database
    }

    public async get(userId: number): Promise<number> {
        const user: any = await this.database.user.findOne({
            where: { id: userId },
            attributes: ['balance']
        })
        if(!user) { throw new Error('User not found with id: ' + userId) }
        return user.balance
    }

    public async update(userId: number, amount: number): Promise<void> {
        await this.database.user.update({
            balance: amount
        },{
            where: { id: userId },
        })
    }

    public async put({email, id, amount, type, title, description}: {
        email: string,
        id: number,
        amount: number,
        type: BalanceHistoryType,
        title: string,
        description: string | null
    }): Promise<void> {
        const balance = await this.get(id)
        const afterUpdated = balance + amount
        const now = moment().tz('Asia/Jakarta')
        await this.database.balanceHistory.create({
            change: amount,
            afterUpdated,
            userId: id,
            userEmail: email,
            title,
            description,
            at: now.unix(),
            type
        })
        await this.update(id, afterUpdated)
    }
}