import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function dl(req: Request, res: Response, storage: Storage) {
    try {
        const alias = req.query.share as string
        const data = await storage.dl(alias)
        res.setHeader('Content-Disposition', `attachment; filename="${data.filename}"`)
        res.setHeader('Content-Type', data.mimeType)
        res.setHeader('Content-Length', data.buffer.length)

        res.send(data.buffer)
    } catch(err: any) {
        res
            .status(500)
            .send(err.message)
    }
}