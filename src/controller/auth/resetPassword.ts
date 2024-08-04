import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function resetPassword(req: Request, res: Response, auth: Auth) {
    try{
        const {created, newPassword, hash} = req.body
        await auth.resetPassword({password: newPassword, created, hash})
        res.json({
            error: false,
            msg: null,
            data: []
        })
    } catch(err) {
        res.json({
            error: true,
            // @ts-ignore
            msg: err.message
        })
    }
}