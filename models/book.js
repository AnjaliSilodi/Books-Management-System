const mongoose = require("mongoose");
const {bookDb} = require("../db/conn")

// Schema Defining for the book
const bookSchema = new mongoose.Schema({
    title: String,
    author: String,
    image: String,
    genre: String
});

// Creating Model i.e. Collection 
const Book = bookDb.model('Book', bookSchema);

module.exports = Book;