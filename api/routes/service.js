const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('../utils/verifyToken');
const createError = require('../utils/error');
const {
    createServiceRequest,
    updateServiceRequest,
    cancelServiceRequest,
    getMyServices,
    getAssignedServices,
    updateServiceStatus,
    getAllServices
} = require('../Controllers/serviceController')


router.post('/', verifyToken, createServiceRequest);
router.put('/:id', verifyToken, updateServiceRequest)
router.put('/:id/cancel', verifyToken, cancelServiceRequest);
router.get('/my', verifyToken, getMyServices);

router.get(
    '/assigned',
    verifyToken,
    (req, res, next) => {
        if (!["technician", "admin"].includes(req.user.role)) {
            return next(createError(403, "Access denied"));
        }
        next();
    },
    getAssignedServices
);

router.put('/:id/status', verifyToken, updateServiceStatus);

router.get('/', verifyToken, verifyAdmin, getAllServices);

module.exports = router;