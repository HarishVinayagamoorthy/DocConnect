const express = require('express');
const router = express.Router();
const {
  sendConnectionRequest,
  acceptConnection,
  declineConnection,
  getAcceptedConnections,
  getPendingConnections,
} = require('../controllers/connectionController');
const { firebaseAuthVerify } = require('../middleware/firebaseAuthVerify');

router.use(firebaseAuthVerify);

router.post('/request', sendConnectionRequest);
router.post('/:id/accept', acceptConnection);
router.post('/:id/decline', declineConnection);
router.get('/', getAcceptedConnections);
router.get('/pending', getPendingConnections);

module.exports = router;
