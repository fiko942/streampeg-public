import { Express, Request, Response } from "express";
import Api from "../../class/Api";

export default async function uploadFile(req: Request, res: Response, api: Api) {
    try {
        const userId = await api.getUserIdByReq(req)
        await api.uploadFile(userId, req.file as Express.Multer.File)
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