import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function shareDetail(req: Request, res: Response, storage: Storage) {
    try {
        const {alias} = req.body
        const session = req.headers['x-session'] as string
        const data = await storage.shareDetail(alias, session)

        res.json({
            error: false,
            msg: null,
            data: data
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}