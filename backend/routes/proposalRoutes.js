
const express = require("express");
const router = express.Router();

const {
    submitProposal,
    getMyProposals,
    getProjectProposals,
    acceptProposal,
    rejectProposal
} = require("../controllers/proposalController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Freelancer views their own submitted proposals
router.get(
    "/my",
    protect,
    authorize("freelancer"),
    getMyProposals
);

// Freelancer submits a proposal
router.post(
    "/:projectId",
    protect,
    authorize("freelancer"),
    submitProposal
);

// Client views proposals for their project
router.get(
    "/project/:projectId",
    protect,
    authorize("client"),
    getProjectProposals
);

// Client accepts a proposal
router.patch(
    "/:proposalId/accept",
    protect,
    authorize("client"),
    acceptProposal
);

// Client rejects a proposal
router.patch(
    "/:proposalId/reject",
    protect,
    authorize("client"),
    rejectProposal
);


module.exports = router;
