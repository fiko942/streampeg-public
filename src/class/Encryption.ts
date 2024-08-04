import crypto from 'crypto'

export default class Encryption {
    private key: Buffer
    private iv: Buffer
    constructor() {
        this.key = Buffer.from('96bb5bf71286197c2e62a861fae079602f9b3dd0d9e1ad8a71af21cfb92a80a1', 'hex')
        this.iv = Buffer.from('869379b7de26db9d82f88b04ba0fb853', 'hex')
    }

    public encrypt(text: string): string {
        const cipher = crypto.createCipheriv('aes-256-cbc', this.key, this.iv);
        let encrypted = cipher.update(text, 'utf-8', 'hex')
        encrypted+= cipher.final('hex')
        return encrypted
    }

    public decrypt(dec: string): string {
        const decipher = crypto.createDecipheriv('aes-256-cbc', this.key, this.iv)
        let decrypted = decipher.update(dec, 'hex', 'utf-8')
        decrypted+= decipher.final('utf-8')
        return decrypted
    }
}