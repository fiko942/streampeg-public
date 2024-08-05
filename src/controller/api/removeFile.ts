import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function removeFile(req: Request, res: Response, api: Api) {
    try {   
        const { id, type }: {
            id: any,
            type: any
        } = req.body
        await api.removeFile(id, type)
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