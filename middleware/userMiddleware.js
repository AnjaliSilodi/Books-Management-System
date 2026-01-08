const jwt = require("jsonwebtoken");
const dotenv = require("dotenv").config();
const cookieParser = require("cookie-parser");
const express = require("express");
const app = express();

app.use(cookieParser());

function verifyJWT(req, res, next){
    const access_token = req.cookies.access_token;
    if(!access_token){
        return res.json({message: "Access denied"});
    }
    jwt.verify(access_token, process.env.ACCESS_TOKEN_SECRET_KEY, (err, data) =>{
        if(err){
            return res.json({message: "Failed to authenticate token"});
        }
        req.user = data;
        next();
    });
};

module.exports = verifyJWT;