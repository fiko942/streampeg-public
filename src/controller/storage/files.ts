import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function files(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.headers['x-session']
        const { search, page } = req.body
        const data = await storage.files(session as string, search, page, req.params.folder)
        res.json({
            error: false,
            msg: null,
            data: { files: data }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message,
        })
    }
}