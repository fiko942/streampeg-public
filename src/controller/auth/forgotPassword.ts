import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function forgotPassword(req: Request, res: Response, auth: Auth) {
    try {
        const { email } = req.body
        await auth.forgotPassword(email)
        res.json({
            error: false,
            msg: null,
            data: []
        })
    } catch(err) {
        res.json({
            error: true,
            msg: err?.toString()    
        })
    }
}