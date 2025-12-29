const express = require('express');
const router = express.Router();
const {verifyToken,
    verifyUser,
    verifyAdmin
} = require('../utils/verifyToken')
const verifyVehicleOwner = require('../utils/verifyVehicleOwnership')
const { registerVehicle,
    updateVehicle,
    deleteVehicle,
    restoreVehicle,
    getSpecificVehicle,
    getAllVehicles } = require('../Controllers/vehicleController');

//Regiter a new vehicle in the database
router.post('/', verifyToken, registerVehicle);

//Update a vehicle's details
router.put('/:id', verifyToken, verifyVehicleOwner, updateVehicle);

//Delete a vehicle by setting 'isActive' to 'false'
router.delete('/:id', verifyToken, verifyVehicleOwner, deleteVehicle);

//Restore a deleted vehicle
router.put('/:id/restore', verifyToken, verifyAdmin, restoreVehicle);

//Get a specific vehicle by ID from the database
router.get('/:id', verifyToken, verifyVehicleOwner, getSpecificVehicle)

//Get all active vehicles associated with the user from the database
router.get('/', verifyToken, getAllVehicles)

module.exports = router;