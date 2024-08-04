import e, { Request, Response } from "express";
import Api from "../../class/Api";
import Session from "../../class/Session";
import User from "../../class/User";

export default async function list(req: Request, res: Response, api: Api, session: Session) {
    try {
        const hash = req.headers['x-session'] as string
        const valid = await session.isValid(hash)
        if(!valid) { throw new Error('Invalid session') }
        const userId = await session.detail(hash)
        const list = await api.list(userId.id)
        res.json({
            error: false,
            msg: null,
            data: { list }
        })
    } catch(err: any) { 
        res.json({
            error: true,
            msg: err.message
        })
    }
}