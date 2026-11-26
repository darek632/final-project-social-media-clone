import {prisma} from "./prisma.js"



// sign up and log in
export async function getUserByUsername(username) { 
    return prisma.user.findUnique({where: {username}});
    //log in 
    // what the user types

}

export async function getUserById(id) { 
    return prisma.user.findUnique({
        where: {id},
        select: {id: true,username: true} // don't send back the password even if hashed

        //log in, assing logged in user to req.user on every request
        // part of JWT

    });
}


export async function createUser(username, password) {
    return prisma.user.create({
        data: {username, password},
        select: {id: true, username: true},
    });
    // sign up 
}
