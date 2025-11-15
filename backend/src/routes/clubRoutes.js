const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');
const { authenticate, isClubMember, hasPermission } = require('../middleware/auth');
const { validateClubCreation, validateUUID } = require('../middleware/validators');

// Public routes
router.get('/', clubController.getAllClubs);
router.get('/:id', validateUUID('id'), clubController.getClubById);

// Protected routes
router.post('/proposals', authenticate, validateClubCreation, clubController.createClubProposal);
router.post('/:clubId/join', authenticate, validateUUID('clubId'), clubController.requestJoinClub);

// Club admin routes
router.get('/:clubId/join-requests', 
  authenticate, 
  isClubMember, 
  hasPermission('manage_members'),
  clubController.getClubJoinRequests
);

router.put('/:clubId/join-requests/:requestId',
  authenticate,
  isClubMember,
  hasPermission('manage_members'),
  clubController.processJoinRequest
);

router.put('/:clubId/members/:userId/role',
  authenticate,
  isClubMember,
  hasPermission('manage_roles'),
  clubController.updateMemberRole
);

router.delete('/:clubId/members/:userId',
  authenticate,
  isClubMember,
  hasPermission('manage_members'),
  clubController.removeMember
);

router.get('/:clubId/stats',
  authenticate,
  clubController.getClubStats
);

module.exports = router;
