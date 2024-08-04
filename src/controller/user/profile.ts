import User from '../../class/User'
import { Request, Response } from 'express'

export default async function profile(req: Request, res: Response, user: User) {
    try {
        const data = await user.profile(req.headers['x-session'] as string)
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