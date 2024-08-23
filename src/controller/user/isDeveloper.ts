import { Request, Response } from "express";
import User from "../../class/User";
import Session from "../../class/Session";

export default async function isDeveloper(req: Request, res: Response, user: User, session: Session) {
    try {
        const hash = req.headers['x-session']
        const sess = await session.detail(hash as string)
        const data = await user.isDeveloper(sess.id)
        res.json({
            error: false,
            msg: null,
            data: { state: data }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}