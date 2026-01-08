const jwt = require("jsonwebtoken");

function verifyAdmin(req, res, next){
    if(req.user.role !== "admin"){
        return res.send("Access denied !!..... You need admin role to access this route !..");
    }
    next();
}

module.exports = verifyAdmin