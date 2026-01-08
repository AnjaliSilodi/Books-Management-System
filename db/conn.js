const mongoose = require("mongoose");

// Connect to MongoDB (Primary connection)
mongoose.connect("mongodb://localhost:27017/")
.then(() => {
    console.log("Connection established with MongoDB");
}).catch((err) => {
    console.log("Error connecting to MongoDB:", err);
});

// Separate connections for each database
const userDb = mongoose.createConnection('mongodb://localhost:27017/RegisteredUser');
const bookDb = mongoose.createConnection('mongodb://localhost:27017/library');

module.exports = { userDb, bookDb };
