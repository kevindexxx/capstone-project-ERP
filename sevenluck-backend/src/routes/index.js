const express = require('express');

const { authenticate } = require('../middlewares/auth.middleware');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const ordersRoutes = require('./orders.routes');
const paymentsRoutes = require('./payments.routes');
const invoicesRoutes = require('./invoices.routes');
const analyticsRoutes = require('./analytics.routes');
const aiRoutes = require('./ai.routes');
const uploadsRoutes = require('./uploads.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);

const protectedRouter = express.Router();
protectedRouter.use(authenticate);
protectedRouter.use('/orders', ordersRoutes);
protectedRouter.use('/payments', paymentsRoutes);
protectedRouter.use('/invoices', invoicesRoutes);
protectedRouter.use('/analytics', analyticsRoutes);
protectedRouter.use('/ai', aiRoutes);
protectedRouter.use('/uploads', uploadsRoutes);

router.use(protectedRouter);

module.exports = router;
