import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function download(req: Request, res: Response, storage: Storage) {
    try {
        const data = await storage.download(req.params.alias)
        res.set('Content-Disposition', `attachment; filename="${data.filename}"`)
        res.set('Content-Type', data.mimeType)
        res.end(data.buffer)
    } catch(err: any) {
        res
        .status(500)
        .send(err.message)
    }
}