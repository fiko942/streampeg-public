import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function balance(req: Request, res: Response, api: Api) {
    try {
        const userId = await api.getUserIdByReq(req)
        const balance = await api.balance(userId)
        res.json({
            error: false,
            msg: null,
            data: { balance }
        })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}