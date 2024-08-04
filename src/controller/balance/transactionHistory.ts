import { Request, Response } from 'express'
import Balance from '../../class/Balance'

export default async function transactionHistory(req: Request, res: Response, balance: Balance) {
    try {
        const session = req.headers['x-session']
        const { page, type } = req.body
        const data = await balance.transactionHistory(session as string, page, type)
        res.json({
            error: false,
            msg: null,
            data: data
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}