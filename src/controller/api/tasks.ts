import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function tasks(req: Request, res: Response, api: Api) {
    try {
        const userId = await api.getUserIdByReq(req)
        const tasks = await api.tasks(userId)
        res.json({
            error: false,
            msg: null,
            data: { tasks }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}