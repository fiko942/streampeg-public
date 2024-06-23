import Database from "./Database";

export default class Task {
    private database: Database

    constructor({ database }: {
        database: Database
    }) {
        this.database = database
    }
}