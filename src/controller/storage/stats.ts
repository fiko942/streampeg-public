import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function stats(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.headers['x-session']
        const data = await storage.stats(session as string)
        res.json({
            error: false,
            msg: null,
            data: {
                stats: data
            }
        })
    } catch(err: any) {
        res.json({  
            error: true,
            msg: err.message
        })
    }
}