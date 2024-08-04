import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function remove(req: Request, res: Response, storage: Storage) {
    try {
        const {aliases} = req.body
        const session = req.headers['x-session'] as string
        await storage.remove(aliases, session)
        res.json({
            error: true,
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