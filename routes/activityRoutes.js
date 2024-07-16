import { Router } from "express"

import validate from "../middleware/schemaValidation.js"

import logoutSchema from "../schemas/logoutSchema.js"
import RequestSchema from "../schemas/requestSchema.js"
import LocationSchema from "../schemas/locationSchema.js"
import SelfRequestSchema from "../schemas/selfRequest.js"
import activityIdSchema from "../schemas/activityIdSchema.js"

import ensureUserIdle from "../middleware/ensureIdle.js"
import authMiddleware from "../middleware/authMiddleware.js"

import denyController from "../controllers/deny.js"
import browseController from "../controllers/browse.js"
import donateController from "../controllers/donate.js"
import cancelController from "../controllers/cancel.js"
import logoutController from "../controllers/logout.js"
import {
    profileController,
    selfProfileController,
} from "../controllers/profile.js"
import activityController from "../controllers/activity.js"
import completeController from "../controllers/complete.js"
import messagesController from "../controllers/messages.js"
import checkTargeted from "../controllers/checkTargeted.js"
import mapController from "../controllers/mapController.js"
import updateLocation from "../controllers/updateLocation.js"
import requestController from "../controllers/otherRequest.js"
import selfRequestController from "../controllers/selfRequest.js"
import historyController from "../controllers/activityHistory.js"

const activityRouter = Router()

activityRouter.use(authMiddleware)

// TODO generic user status ensuring middleware for various activity
// modifying routes instead of just ensureUserIdle

// TODO Rectify assumption that an activity will be found in controllers below

// Update user's location from client device
activityRouter.post("/updatelocation", validate(LocationSchema), updateLocation)

// Get the current activity for a user
activityRouter.get("/activity", activityController)
// Get the history of activities by a user
activityRouter.get("/history", historyController)

// Get doner information and global requests (by other users or mediated)
activityRouter.get("/browse", ensureUserIdle, browseController)

// Get latitude and longitude of various doners
activityRouter.get("/map", ensureUserIdle, mapController)

// Check for targeted requests to user
activityRouter.get("/checktargeted", ensureUserIdle, checkTargeted)

// Get profile information on basis of id
activityRouter.get("/profile/:id", profileController)

// Get personal profile information
activityRouter.get("/me", selfProfileController)

// Get messages with particular user (targetId)
activityRouter.get("/messages/:userId", messagesController)

// Make targeted or global request for self
activityRouter.post(
    "/request/self",
    validate(SelfRequestSchema),
    ensureUserIdle,
    selfRequestController,
)
// Make targeted or global request for other
activityRouter.post(
    "/request",
    validate(RequestSchema),
    ensureUserIdle,
    requestController,
)
// Accept pending global request or targeted request
// TODO route also similar to /activity/deny see if optimization possible
activityRouter.post(
    "/donate",
    validate(activityIdSchema),
    ensureUserIdle,
    donateController,
)
// Deny targeted request
activityRouter.post(
    "/deny",
    validate(activityIdSchema),
    ensureUserIdle,
    denyController,
)
// Cancel request made for blood (global or targeted)
activityRouter.post("/cancel", validate(activityIdSchema), cancelController)
// Complete accepted blood request
// TODO route also similar to /cancel see if optimization possible
activityRouter.post("/complete", validate(activityIdSchema), completeController)

// Logout via deletion of refresh token
activityRouter.post("/logout", validate(logoutSchema), logoutController)

export default activityRouter
