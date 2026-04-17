const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDb = require("./config/dbconnect");
const bodyParser = require('body-parser');
const authRoute = require('./routes/authRoute');
const authController = require('../backend/controllers/authController');

dotenv.config();

const PORT = process.env.PORT;

const app = express();

//middleWare

app.use(express.json()) // parse request body data
app.use(cookieParser()) // parse token for every request
app.use(bodyParser.urlencoded({extended:true}))

// database connection 
connectDb()


//Routes
app.use('/api/auth', authRoute);

app.listen(PORT, () => {
  console.log(`server is running on port number ${PORT}`);
});
