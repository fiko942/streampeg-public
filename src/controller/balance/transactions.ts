import { Request, Response } from 'express'
import Balance from '../../class/Balance'

export default async function transactions(req: Request, res: Response, balance: Balance) {
    try {
        const session = req.headers['x-session'] as string
        const data = await balance.transactions(session)
        res.json({
            error: false,
            msg: null,
            data
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}