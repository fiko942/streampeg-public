require('dotenv').config()

import Server from "./class/Server"
import Database from "./class/Database"
import Encryption from "./class/Encryption"
import User from "./class/User"
import Session from "./class/Session"
import Auth from "./class/Auth"
import Email from "./class/Email"

const database = new Database()
const email = new Email()
const encryption = new Encryption()
const user = new User({ database, email })
const session = new Session({ database })
const auth = new Auth({ database, user, encryption, session, email })

// @ts-ignore
const server = new Server(process.env.SERVER_PORT, {
    auth,
    database,
    session,
    encryption,
    user,
})
server.start()