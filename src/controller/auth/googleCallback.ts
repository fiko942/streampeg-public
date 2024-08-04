import Auth from "../../class/Auth";
import { Request, Response } from "express";


export default async function googleCallback(req: Request, res: Response, auth: Auth) {
    try {
        const session = await auth.googleCallback(req.query.code as string)
        res.redirect(`${process.env.FRONTEND_URL}/login?session=${session}`)
    } catch(err: any) {
        res.json({
            error: true,
            msg: err.message
        })
    }
}