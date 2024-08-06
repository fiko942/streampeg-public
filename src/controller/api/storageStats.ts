import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function storageStats(req: Request, res: Response, api: Api) {
    try {
        const userId = await api.getUserIdByReq(req)
        const stats = await api.storageStats(userId)
        res.json({
            error: false,
            msg: null,
            data: { stats }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}