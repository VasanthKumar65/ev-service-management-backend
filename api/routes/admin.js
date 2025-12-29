const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin, verifyUser } = require('../utils/verifyToken');
const {
    getAllUsers, 
    getAllActiveUsers, 
    getAllVehicles, 
    getAllActiveVehicles,
    assignTechnician,
    promoteToTechnician
} = require('../Controllers/adminController')
//Get all active users from the database
router.get('/users/active', verifyToken, verifyAdmin, getAllActiveUsers);

//Get all users from the database
router.get('/users', verifyToken, verifyAdmin, getAllUsers);

//Get all active vehicles from the database
router.get('/vehicles/active', verifyToken, verifyAdmin, getAllActiveVehicles)

//Get all vehicles from the database
router.get('/vehicles', verifyToken, verifyAdmin, getAllVehicles)

//Assign Technician to service
router.put('/services/:id/assign', verifyToken, verifyAdmin, assignTechnician);

router.put('/users/:id/promote', verifyToken, verifyAdmin, promoteToTechnician)

module.exports = router;