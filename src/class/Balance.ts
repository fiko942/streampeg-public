import Database from './Database'
import moment from 'moment-timezone'
import Session from './Session'
import { Op } from 'sequelize'

export default class Balance {
    private database: Database
    private session: Session

    constructor({ database, session }: {
        database: Database,
        session: Session
    }) {
        this.session = session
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

    public async transactionHistory(session: string, page: number, type: "expense" | "income" | "all"): Promise<TransactionHistory[]> {
        let _: TransactionHistory[] = []
        const limit = 30
        const sessionDetail = await this.session.detail(session)
        let where: any = {
            userEmail: sessionDetail.email,
            userId: sessionDetail.id,
        }
        if(type === 'expense') {
            where['change'] = { [Op.lt]: 0 }
        } else if(type === 'income') {
            where['change'] = { [Op.gt]: 0 }
        }
        const res: any = await this.database.balanceHistory.findAll({
            where,
            limit,
            offset: page * limit,
            order: [
                ['at', 'DESC']
            ]
        })
        for(const item of res) {
            _.push({
                amount: item.change,
                balanceAfterUpdated: item.afterUpdated,
                title: item.title,
                description: item.description,
                at: item.at,
                type: item.type
            })
        }
        return _
    }
}