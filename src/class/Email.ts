import nodemailer, { Transporter } from 'nodemailer'

export default class Email {
    private transporter: Transporter

    constructor() {
        this.transporter = nodemailer.createTransport({
            // @ts-ignore
            host: process.env.MAIL_HOST,
            port: process.env.MAIL_PORT,
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS
            },
            secure: true,
            // tls: {
            //     ciphers: 'SSLv3'
            // }
        })
    }

    public async sent(target: string, subject: string, message: string): Promise<void> {
        this.transporter.sendMail({
            from: `StreamPEG <${process.env.MAIL_USER}>`,
            to: target,
            subject: `StreamPEG - ${subject}`,
            text:         
`
Halo,

${message}

Salam hangat,
Tim StreamPEG (https://streampeg.com)
`
        }, (err, info) => {
            console.log(err ? err : info)
        })
    }
}