const jwt = require("jsonwebtoken");


const genrateToken = (userId) =>{
    return jwt.sign({userId}, process.env.JWT_SECRET, {
        expiresIn : '1y',
    })
}

module.exports = genrateToken;