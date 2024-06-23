import { Request, Response } from "express";
import Storage from "../../class/Storage";

export default async function remove(req: Request, res: Response, storage: Storage) {
    try {
        const {aliases} = req.body
        await storage.remove(aliases)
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