import { Request, Response } from "express";
import Auth from "../../class/Auth";

export default async function register(req: Request, res: Response, auth: Auth) {
    try {
        const {email, password} = req.body
        await auth.register(email, password)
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