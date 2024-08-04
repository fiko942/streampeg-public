import { Request, Response } from 'express'
import Balance from '../../class/Balance'

export default async function removeTransaction(req: Request, res: Response, balance: Balance) {
    try {
        const {id} = req.body
        await balance.removeTransaction(id)
        res.json({
            error: false,
            msg: null,
            data: []
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}