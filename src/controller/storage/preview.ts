import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function preview(req: Request, res: Response, storage: Storage) {
    try {
        const session = req.query.h
        const data = await storage.preview(req.params.alias, session as string)
        res.set('Content-Type', data.mimeType)
        res.set('Content-Disposition', `inline; filename="${data.filename}"`)
        res.send(data.buffer)
    } catch(err: any) {
        res
            .status(500)
            .send(err.message)
    }
}