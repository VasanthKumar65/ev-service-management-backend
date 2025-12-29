const express = require('express');
const router = express.Router();
const {verifyToken,
    verifyUser,
    verifyAdmin
} = require('../utils/verifyToken')
const { updateUser,
    deleteUser,
    restoreUser,
    getSpecificUser,
    getAllUsers } = require('../Controllers/userController');

// router.get('/checkauthentication', verifyToken ,(req,res,next) => {
//     res.send("Hello user,you are logged in")
// })

// router.get('/checkuser/:id', verifyUser, (req,res,next) => {
//     res.send('Hello user, you are logged  in and you can delete your account')
// })

// router.get('/checkadmin/:id', verifyAdmin, (req,res,next) => {
//     res.send('Hello admin, you are logged  in and you can delete all accounts')
// })

//Update a user's details
router.put('/:id', verifyUser,updateUser);

//Delete a user by setting 'isActive' to 'false'
router.delete('/:id', verifyUser,deleteUser);

//Restore a deleted user
router.put('/:id/restore', verifyAdmin, restoreUser);

//Get a specific user by ID from the database
router.get('/:id', verifyUser,getSpecificUser)

module.exports = router;