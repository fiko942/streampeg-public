import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function changePublicAccess(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.headers['x-session'] as string
        const {alias, state} = req.body
        await storage.changePublicAccess(alias, session, state)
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