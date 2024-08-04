import { Request, Response } from "express";
import Session from "../../class/Session";

export default async function isValid(req: Request, res: Response, sessionEngine: Session) {
    try {
        const {session} = req.body
        const valid = await sessionEngine.isValid(session)
        res.json({
            error: false,
            msg: null,
            data: { valid }
        })
    } catch(err) {
        res.json({
            error: true,
            msg: err?.toString()
        })
    }
}