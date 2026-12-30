const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const axios = require('axios');
const public_users = express.Router();


public_users.post("/register", (req,res) => {
  //Write your code here
  const { username, password } = req.body || {};

  if (typeof username !== "string" || username.trim() === "") {
    return res.status(400).json({ message: "Username is required." });
  }

  if (typeof password !== "string" || password.trim() === "") {
    return res.status(400).json({ message: "Password is required." });
  }

  const cleanUsername = username.trim();
  const usernameExists = users.some(user => user.username === cleanUsername);

  if(usernameExists) {
    return res.status(409).json ({ message: "Username already exists" });
  }

  users.push({ username: cleanUsername, password})
  return res.status(201).json({message: "User registered successfully"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  //Write your code here
    return res.status(200).send(
        JSON.stringify(books, null, 4)
    );
});

public_users.get('/promise/books', function(req,res) {
  axios.get('http://localhost:5000/')
  .then(response => {
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  })
  .catch(error => {
            return res.status(500).send(error.message);
  });
});


// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).send(
            JSON.stringify(books[isbn], null, 4)
        );
    }

    return res.status(404).json({
        message: "Book not found"
    });
});

public_users.get('/promise/isbn/:isbn', function(req,res) {
  const isbn = req.params.isbn;
  return axios.get(`http://localhost:5000/isbn/${isbn}`)
    .then (response => {
      return res.status(200).send(
        JSON.stringify(response.data, null, 4)
      );
    })
    .catch(error => {
      return res.status(500).send(error.message);
    });
})
  
// Get book details based on author
public_users.get('/author/:author', function (req, res) {
    const author = req.params.author;

    const filteredBooks = Object.values(books).filter(
        book => book.author === author
    );

    return res.status(200).send(
        JSON.stringify(filteredBooks, null, 4)
    );
});

public_users.get('/promise/author/:author', function (req, res) {

    const author = req.params.author;

    return axios.get(
        `http://localhost:5000/author/${encodeURIComponent(author)}`
    )
        .then(response => {
            return res.status(200).send(
                JSON.stringify(response.data, null, 4)
            );
        })
        .catch(error => {
            return res.status(error.response?.status || 500)
                .send(error.response?.data || error.message);
        });
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title.trim().toLowerCase();
  const matchingBooks = [];

  for (const isbn of Object.keys(books)) {
    const book = books[isbn];

    if (book.title.trim().toLowerCase() === title) {
      matchingBooks.push({ isbn, ...book });
    }
  }

  if (matchingBooks.length === 0) {
    return res.status(404).json({ message: "No books found for this title" });
  }

  return res.status(200).json({
    message: "Books found",
    books: matchingBooks
  });
});

public_users.get('/promise/title/:title', function (req, res) {

    const title = req.params.title;

    return axios.get(
        `http://localhost:5000/title/${encodeURIComponent(title)}`
    )
        .then(response => {
            return res.status(200).send(
                JSON.stringify(response.data, null, 4)
            );
        })
        .catch(error => {
            return res.status(error.response?.status || 500)
                .send(error.response?.data || error.message);
        });
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
  const isbn = req.params.isbn.trim();

  if(!Object.hasOwn(books, isbn)){
    return res.status(404).json({ message: "Book not found" });
  }

    return res.status(200).json({
      message: "Book reviews retrieved successfully.",
      reviews: books[isbn].reviews
  });
});

module.exports.general = public_users;
