const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
//write code to check is the username is valid
}

const authenticatedUser = (username,password)=>{ //returns boolean
//write code to check if username and password match the one we have in records.
  return users.some(user => 
    user.username === username && user.password === password
  );
};

//only registered users can login
regd_users.post("/login", (req,res) => {
  //Write your code here
  const { username, password } = req.body;

  if (typeof username !== "string" || username.trim() === "") {
    return res.status(400).json({ message: "Username is required." });
  }

  if (typeof password !== "string" || password.trim() === "") {
    return res.status(400).json({ message: "Password is required." });
  }

  const cleanUsername = username.trim();
  if(!authenticatedUser(username,password)) {
    return res.status(401).json({ message: "Invalid username or password." });
  }
  const accessToken = jwt.sign({ username:cleanUsername }, process.env.JWT_SECRET, {
    algorithm:"HS256",
    expiresIn:"1h"
  });

  req.session.authorization = { accessToken };
  return res.json({ message: "Logged in successfully. " });
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  //Write your code here
  console.log("Entered auth:", req.method, req.originalUrl);
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.user.username;

  if (!Object.hasOwn(books, isbn)) {
    return res.status(404).json({ message: "Book not found." });
  }

  if (typeof review !== "string" || review.trim() === "") {
    return res.status(400).json({ message: "Please provide a review." });
  }

  const book = books[isbn];
  book.reviews = {
    ...book.reviews,
    [username]: review.trim()
  };

  return res.status(200).json({message: "Review saved.", reviews: book.reviews});
});

regd_users.delete("/auth/review/:isbn", (req, res)=> {
  const isbn = req.params.isbn;
  const username = req.user.username;

  if(!Object.hasOwn(books,isbn)){
    return res.status(404).json({ message: "Book not found." });
  }

  const reviews = books[isbn].reviews;

  if (!Object.hasOwn(reviews, username)) {
    return res.status(404).json({
      message: "You have no review for this book."
    });
  }

  delete reviews[username];
  return res.status(200).json({
    message: "Your review was deleted.",
    reviews
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
