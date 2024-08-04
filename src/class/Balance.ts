import Database from './Database'
import moment from 'moment-timezone'
import Session from './Session'
import { Op } from 'sequelize'
import { v4 as uuidv4 } from 'uuid'
import fetch from 'node-fetch'
import Storage from './Storage'

export default class Balance {
    private database: Database
    private session: Session
    private storage: Storage

    constructor({ database, session, storage }: {
        database: Database,
        session: Session,
        storage: Storage
    }) {
        this.session = session
        this.database = database
        this.storage = storage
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

        if(type === 'topup') {
            const res: any = await this.database.transaction.findOne({
                where: {
                    userId: id,
                    userEmail: email,
                    amount: amount
                },
                attributes: ['id']
            })
            if(res) {
                await this.database.transaction.update({
                    status: 'success'
                }, { where: { id: res.id } })
                await this.storage.setLimit(id, 5120)
            }
        }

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

    private async getUserName(id: number): Promise<string> {
        const user: any = await this.database.user.findOne({ where: { id }, attributes: ['name'] })
        if(!user) { throw new Error('User was not found') }
        return user.name
    }

    public async deposit(session: string, amount: number): Promise<DepositResult> {
        if(amount < 75000) { throw new Error('Err Params') }
        const transactions = await this.transactions(session)
        if(transactions.length >= 3) { throw new Error('Maksimal 3 transaksi diabaikan / dibatalkan, silahkan dihapus transaksi sebelumnya untuk membuat transaksi baru') }
        if(transactions.length > 0) {
            const lastTransaction = transactions[0]
            const now = moment().tz('Asia/Jakarta').unix()
            if(now < (lastTransaction.at + 120)) { throw new Error('Anda telah membuat transaksi beberapa waktu terkahir, coba beberapa saat lagi') }
        }

        const sessionDetail = await this.session.detail(session)
        const userName = await this.getUserName(sessionDetail.id)
        // Request for generate the transaction
        const transactionAlias = uuidv4()
        const authString = btoa(`${process.env.MIDTRANS_SERVER_KEY}:`)
        const callbackUrl = `${process.env.FRONTEND_URL}/app/balance`
        const payload = {
            transaction_details: {
                order_id: transactionAlias,
                gross_amount:  amount,
            },
            item_details: {
                id: 942,
                price: amount,
                quantity: 1,
                name: "StreamPEG"
            },
            customer_details: {
                first_name: userName,
                email: sessionDetail.email,
            },
            callbacks: {
                finish: callbackUrl,
                error: callbackUrl,
                pending: callbackUrl
            },
            display_name: "StreamPEG",
            custom_field1: sessionDetail.id,
            custom_field2: "StreamPEG",
            custom_field3: sessionDetail.email
        }

        const hitUrl = `${process.env.MIDTRANS_APP_URL}/snap/v1/transactions`
        const response = await fetch(hitUrl, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Basic ${authString}`
            },
            body: JSON.stringify(payload)
        })
        if(response.status !== 201) { throw new Error('Server sedang sibuk, silahkan coba beberapa saat lagi: ' + response.status.toString()); }
        const data: any = await response.json() // Response data of midtrans
        const now = moment().tz('Asia/Jakarta')
        await this.database.transaction.create({
            alias: transactionAlias,
            userEmail: sessionDetail.email,
            userId: sessionDetail.id,
            status: "waiting_payment",
            created: now.unix(),
            amount,
            userName: userName,
            token: data.token,
            redirectUrl: data.redirect_url
        })

        return {
            token: data.token,
            redirectUrl: data.redirect_url,
            customer: {
                name: userName,
                email: sessionDetail.email
            },
            status: 'waiting_payment',
            id: transactionAlias,
            amount: amount,
            at: now.unix()
        }
    }

    public async transactions(session: string): Promise<DepositResult[]> {
        let _: DepositResult[] = []
        const sess = await this.session.detail(session)
        const res: any = await this.database.transaction.findAll({
            where: { userId: sess.id, userEmail: sess.email, status: {
                [Op.not]: 'success'
                } },
            order: [
                ['created', "DESC"]
            ]
        })
        for(const item of res) {
            _.push({
                token: item.token,
                customer: {
                    name: item.userName,
                    email: item.userEmail,
                },
                status: item.status,
                id: item.alias,
                redirectUrl: item.redirectUrl,
                amount: item.amount,
                at: item.created
            })
        }
        return _

    }

    public async cancelTransaction(alias: string): Promise<void> {
        await this.database.transaction.update({
            status: "canceled"
        }, { where: {alias, status: {
            [Op.not]: 'success'
                }} })
    }

    public async removeTransaction(alias: string): Promise<void> {
        await this.database.transaction.destroy({
            where: { alias, status: {
                [Op.not]: 'success'
            } }
        })
    }
}