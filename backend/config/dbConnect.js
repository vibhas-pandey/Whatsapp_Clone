const mongoose = require("mongoose");

const connectDb = async() => {

    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("mongoDb connected successfully");
        
    } catch (error) {
        console.error('error connecting database', error.message)
        process.exit(1)
    }
}

module.exports = connectDb;