import { Request, Response } from "express";
import Session from "../../class/Session";
import Api from "../../class/Api";

export default async function setActive(req: Request, res: Response, session: Session, api: Api) {
    try {
        const { state, id } = req.body
        const hash = req.headers['x-session'] as string
        const valid = await session.isValid(hash)
        if(!valid) { throw new Error('Invalid session') }
        const det = await session.detail(hash)
        await api.setActive(id, state, det.id)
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