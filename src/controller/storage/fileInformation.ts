import { Response, Request } from "express";
import Storage from "../../class/Storage";

export default async function fileInformation(req: Request, res: Response, storage: Storage) {
    try {
        const { alias } = req.body
        const data = await storage.fileInformation(alias)
        res.json({
            error: false,
            msg: null,
            data: data
        })
    } catch (err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}