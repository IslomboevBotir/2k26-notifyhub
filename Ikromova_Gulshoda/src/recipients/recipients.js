// Composite Pattern
// User — отдельный получатель.
// Group — группа пользователей и других групп.
class User {
    constructor(name, phone) {
        this.name = name
        this.phone = phone
    }
}
class Group {
    constructor(name) {
        this.name = name
        this.members = []
    }
    add(member) {
        this.members.push(member)
    }
    getUsers() {
        let users = [];
        for (const member of this.members) {
            if (member instanceof User) {
                users.push(member)
            } else if (member instanceof Group) {
                users = users.concat(member.getUsers())
            }
        }
        return users
    }
}
module.exports = { User, Group }
