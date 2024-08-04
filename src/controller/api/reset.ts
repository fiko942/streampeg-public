import { Request, Response } from "express";
import Api from "../../class/Api";
import Session from "../../class/Session";

export default async function reset(req: Request, res: Response, api: Api, session: Session) {
    try {
         const {id} = req.body
         const hash = req.headers['x-session'] as string
         const valid = await session.isValid(hash)
         if(!valid) { throw new Error('Invalid session') }
         const sessDetail = await session.detail(hash)
         const newSession = await api.reset(id, sessDetail.id)
         res.json({
            error: false,
            msg: null,
            data: { newSession }
         })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
} 