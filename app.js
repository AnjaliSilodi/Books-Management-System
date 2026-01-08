const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const User = require("./models/user")
const Book = require("./models/book")
const connection = require("./db/conn")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv").config();
const userMiddleware = require("./middleware/userMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");
const GoogleStrategy = require("passport-google-oauth20");
const FacebookStrategy = require("passport-facebook");
const TwitterStrategy = require("passport-twitter");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const MongoStore = require("connect-mongo");
const passport = require("passport");

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const mongoURL = "mongodb://localhost:27017/Final_Session_DB";

app.use(
    session({
        secret: process.env.SESSION_SECRET_KEY,
        resave: true,
        saveUninitialized: false,
        store: new MongoStore({ mongoUrl: mongoURL })
    })
);

//INITIALIZING PASSPORT JS AND SESSION
app.use(passport.initialize());
app.use(passport.session());

// Get all books
app.get('/books', async (req, res) => {
    try {
        const books = await Book.find().sort({ '_id': -1 });
        res.json(books)
    } catch (err) {
        res.status(401).send('Error fetching books');
    }
});

// Adding a new book
app.post('/books', async (req, res) => {
    const { title, author, image, genre } = req.body;

    if (!title || !author || !image || !genre) {
        return res.send("All the fields are required");
    }

    const newBook = new Book({ title, author, image, genre });

    try {
        await newBook.save();
        res.status(200).send("Book added successfully!!....");
    } catch (err) {
        res.send("Error in adding book")
    }
});

app.get('/books/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id)
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        res.json(book);
    } catch (err) {
        res.json({ error: "Server error" })
    }
});

// Edit book by _id
app.put('/books/:id', async (req, res) => {
    const { title, author, image, genre } = req.body;

    const _id = req.params.id

    try {
        const updatedBook = await Book.findByIdAndUpdate(_id, { title, author, image, genre });
        res.json(updatedBook);
    } catch (err) {
        res.send("Error came while updating book")
    }
});

// Deleting a book by _id
app.delete('/books/:id', async (req, res) => {
    const _id = req.params.id;
    try {
        await Book.findByIdAndDelete(_id);
        res.send("Book deleted successfully")
    } catch (err) {
        res.send("Error came while removing the book")
    }
});


//USER REGISTRATION
app.post('/register', async (req, res) => {
    try {
        const { username, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);

        const User1 = new User({ username, email, password: hashedPassword, role });
        const createUser = await User1.save();

        res.sendFile("login.html", { root: path.join(__dirname, "public") });
    }
    catch (err) {
        return res.send(err)
    }
});

// USER LOGIN
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const userData = await User.findOne({ email });

    if (!userData) {
        return res.send("User does not exist");
    }

    const match = await bcrypt.compare(password, userData.password);
    if (!match) {
        return res.send("Wrong credentials")
    }

    const payload = {
        username: userData.username,
        role: userData.role
    };

    const access_token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET_KEY)

    if (userData.role === "admin") {
        res.cookie("access_token", access_token);
        return res.sendFile("books.html", { root: path.join(__dirname, "public") })
    }
    res.sendFile("stuBooks.html", { root: path.join(__dirname, "public") })
    res.cookie("access_token", access_token);
});

// CHECKING IF A USER IS ADMIN OR NOT USING TWO MIDDLEWARE - USERMIDDLEWARE TO VERIFY IF USER IS AUTHENTICATED AND ADMINMIDDLEWARE TO CHECK THE USER ROLE 
app.get('/admin', userMiddleware, adminMiddleware, (req, res) => {
    res.sendFile("books.html", { root: path.join(__dirname, "public") })
});


// OAuth GOOGLE, FACEBOOK, TWITTER - STRATEGIES

// GOOGLE STRATEGY
passport.use(
    new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:3000/auth/google/callback"
    }, async (access_token, refresh_token, profile, done) => {
        try {
            let user = await User.findOne({ email: profile.emails[0].value });

            if (!user) {
                const newUser = new User({
                    username: profile.displayName,
                    email: profile.emails[0].value,
                    password: '',
                    role: 'user'
                });
                user = await newUser.save();
            }
            done(null, user);
        } catch (err) {
            done(err);
        }
    })
);

// FACEBOOK STRATEGY
passport.use(
    new FacebookStrategy({
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: "http://localhost:3000/auth/facebook/callback",
        profileFields: ['id', 'displayName', 'email']
    }, async (access_token, refresh_token, profile, done) => {
        try {
            let user = await User.findOne({ email: profile.emails[0].value });

            if (!user) {
                const newUser = new User({
                    username: profile.displayName,
                    email: profile.emails[0].value,
                    password: '',
                    role: 'user'
                });
                user = await newUser.save();
            }
            done(null, user);
        } catch (err) {
            done(err);
        }
    })
);

// TWITTER STRATEGY
passport.use(
    new TwitterStrategy({
        consumerKey: process.env.TWITTER_CONSUMER_KEY,
        consumerSecret: process.env.TWITTER_CONSUMER_SECRET,
        callbackURL: "http://localhost:3000/auth/twitter/callback",
        includeEmail: true
    }, async (access_token, refresh_token, profile, done) => {
        try {
            let user = await User.findOne({ email: profile.emails[0].value });

            if (!user) {
                const newUser = new User({
                    username: profile.displayName,
                    email: profile.emails[0].value,
                    password: '',
                    role: 'user'
                });
                user = await newUser.save();
            }
            done(null, user);
        } catch (err) {
            done(err);
        }
    })
);

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

app.get('/', (req, res) => {
    res.sendFile("login.html", { root: path.join(__dirname, "public") });
});

// CALLING PASSPORT MIDDLEWARE FOR GOOGLE STRATEGY
app.get('/auth/google', passport.authenticate('google', { scope: ["profile", "email"] }));

// IF USER IS AUTHENTICATED BY GOOGLE - HE/SHE WILL BE REDIRECTED TO THIS ROUTE 
app.get('/auth/google/callback', passport.authenticate('google', { failureRedirect: '/' }), (req, res) => {    //ON FAILURE REDIRECT AGAIN TO LOGIN PAGE
    const user = req.user;  //OTHERWISE CREATE A JWT AND SEND IT TO CLIENT USING COOKIES

    const payload = {
        username: user.username,
        role: user.role
    };

    const access_token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET_KEY);

    res.cookie("access_token", access_token);
    res.redirect('/role');
});

// CALLING PASSPORT MIDDLEWARE FOR FACEBOOK STRATEGY
app.get('/auth/facebook', passport.authenticate('facebook'));

// IF USER IS AUTHENTICATED BY GOOGLE - HE/SHE WILL BE REDIRECTED TO THIS ROUTE 
app.get('/auth/facebook/callback', passport.authenticate('facebook', { failureRedirect: '/' }), (req, res) => {
    const user = req.user;

    const payload = {
        username: user.username,
        role: user.role
    };

    const access_token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET_KEY);

    res.cookie("access_token", access_token);
    res.redirect('/role');
});

// CALLING PASSPORT MIDDLEWARE FOR TWITTER STRATEGY
app.get('/auth/twitter', passport.authenticate('twitter'));

// IF USER IS AUTHENTICATED BY GOOGLE - HE/SHE WILL BE REDIRECTED TO THIS ROUTE 
app.get('/auth/twitter/callback', passport.authenticate('twitter', { failureRedirect: '/' }), (req, res) => {
    const user = req.user;

    const payload = {
        username: user.username,
        role: user.role
    };

    const access_token = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET_KEY);

    res.cookie("access_token", access_token)
    res.redirect('/role');
});

// IMPLEMENTING ROLE BASED REDIRECTION WHEN AUTHENTICATED USING OAUTH STRATEGIES
app.get('/role', (req, res) => {
    if (req.user.role === 'admin') {
        res.sendFile("books.html", { root: path.join(__dirname, "public") });
    } else {
        res.sendFile("stuBooks.html", { root: path.join(__dirname, "public") });
    }
});

// LOGOUT ROUTE
app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return next(err);
        }
        res.clearCookie("access_token");
        res.clearCookie("connect.sid");
        res.sendFile("index.html", { root: path.join(__dirname, "public") });
    });
});

app.listen(3000, () => {
    console.log("Server has started");
});