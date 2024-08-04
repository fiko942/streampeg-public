import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function emptyTrash(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.headers['x-session'] as string
        await storage.emptyTrash(session)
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