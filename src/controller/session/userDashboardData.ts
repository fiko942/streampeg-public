import { Request, Response } from 'express'
import Session from '../../class/Session'

export default async function userDashboardData(req: Request, res: Response, session: Session) {
    try {
        const data = await session.userDashboardData(req.headers['x-session'] as string)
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