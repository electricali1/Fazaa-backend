const mongoose = require("mongoose")
const dns = require("dns")

dns.setServers(["8.8.8.8", "1.1.1.1"])

async function connectToDB(){
    try{
        const connection = await mongoose.connect(process.env.MONGODB_URI)
        console.log(`Connected to MongoDB: ${connection.connection.name}`);
    }
    catch(error){
        console.log("Error Occured",error)
    }
}

module.exports = connectToDB