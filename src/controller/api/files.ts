import { Request, Response } from "express";
import Api from "../../class/Api";

export default async function files(req: Request, res: Response, api: Api) {
    try {
         const userId = await api.getUserIdByReq(req)
         const files = await api.files(userId)
         res.json({
            error: false,
            msg: null,
            data: { files }
         })
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}