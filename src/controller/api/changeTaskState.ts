import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function changeTaskState(req: Request, res: Response, api: Api) {
    try {
        const { alias, state } = req.body
        await api.changeTaskState(alias, state)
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