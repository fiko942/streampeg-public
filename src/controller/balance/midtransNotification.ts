import { Request, Response } from 'express'
import Balance from '../../class/Balance'

export default async function midtransNotification(req: Request, res: Response, balance: Balance) {
    try {
        const data: any = req.body
        if(data.status_code == '200' && data.fraud_status === 'accept') {
            if(data.custom_field2 == 'StreamPEG') { // IF for streampeg software
                console.log(data.gross_amount)
                await balance.put({
                    email: data.custom_field3,
                    id: parseInt(data.custom_field1),
                    amount: parseInt(data.gross_amount),
                    title: `Topup Deposit`,
                    description: data.transaction_id,
                    type: 'topup'
                })
            }
        }
        res.status(200).send()
    } catch(err) {
        console.error(err)
        res.status(200).end()
    }
}