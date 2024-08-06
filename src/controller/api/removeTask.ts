import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function removeTask(req: Request, res: Response, api: Api) {
    try {
        const { alias } = req.body
        await api.removeTask(alias)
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