import { Request, Response } from "express";
import Api from "../../class/Api";

export default function test(req: Request, res: Response, api: Api) {
    res.json({
        error: false,
        msg: null,
        data: api.test()
    })
}