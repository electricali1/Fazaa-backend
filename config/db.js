const mongoose = require("mongoose")
const dns = require("dns")

// Some computers use a local DNS (like Cloudflare WARP) that can't find the
// "mongodb+srv" address, so we tell Node to use Google and Cloudflare DNS instead.
dns.setServers(["8.8.8.8", "1.1.1.1"])

async function connectToDB(){ //connection to the database
    try{
        const connection = await mongoose.connect(process.env.MONGODB_URI)
        console.log(`Connected to MongoDB: ${connection.connection.name}`);
    }
    catch(error){
        console.log("Error Occured",error)
    }
}

module.exports = connectToDB