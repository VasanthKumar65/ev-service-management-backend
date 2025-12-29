const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser')
const authRoute = require('./api/routes/auth')
const userRoute = require('./api/routes/user')
const vehiclesRoute = require('./api/routes/vehicles')
const serviceRoute = require('./api/routes/service')
const adminRoute = require('./api/routes/admin')
const app = express();
dotenv.config();

const connect = async () => {
    try {
        await mongoose.connect(process.env.MONGO);
        console.log('Connected to MongoDB');
    }
    catch (error) {
        throw (error);
    }
}

mongoose.connection.on('disconnected',() =>{
    console.log("MogoDB disconnected!");
})

mongoose.connection.on('connected',() => {
    console.log("MongoDB connected!")
})

app.use(cookieParser());
app.use(express.json());

app.use('/api/auth',authRoute);
app.use('/api/user',userRoute);
app.use('/api/vehicles',vehiclesRoute);
app.use('/api/service',serviceRoute);
app.use('/api/admin',adminRoute);

app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Something went wrong!",
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    });
});
    
app.listen(8800, () => {
    connect();
    console.log('Connected to backend and server is running on port 8800!!')
})