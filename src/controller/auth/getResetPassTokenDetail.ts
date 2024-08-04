import e, { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function getResetPassTokenDetail(req: Request, res: Response, auth: Auth) {
    try {
        const {hash, created} = req.body
        const data = await auth.getResetPassTokenDetail(created, hash)
        res.json({
            error: false,
            msg: null,
            data
        })
    } catch(err) {
        res.json({
            error: true,
            // @ts-ignore
            msg: err.message
        })
    }
}