import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function uploadFile(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.headers['x-session']
        const file = req.file as Express.Multer.File
        console.log(file)
        await storage.uploadFile(file, session as string)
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