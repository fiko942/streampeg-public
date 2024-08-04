import { Request, Response } from 'express'
import Balance from '../../class/Balance'

export default async function deposit(req: Request, res: Response, balance: Balance) {
    try {
        const {amount} = req.body
        const session = req.headers['x-session'] as string
        const data = await balance.deposit(session, amount)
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