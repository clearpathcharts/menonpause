
/**
 * @fileoverview Scaffolding for Firebase Cloud Functions.
 * These functions can handle background tasks, triggered events, and callable server logic.
 * For a Next.js app, many callable functions can be replaced by Next.js Server Actions.
 */

import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";
import {onDocumentCreated} from "firebase-functions/v2/firestore";
import {onCall, HttpsError} from "firebase-functions/v2/https";
import {beforeUserCreated} from "firebase-functions/v2/identity";

admin.initializeApp();

/**
 * Example: Function to set a custom claim for a user role upon creation.
 * This is a secure way to assign roles.
 */
export const setInitialRole = beforeUserCreated(async (event) => {
  const customClaims = {
    role: "member", // Assign 'member' role to all new users by default
  };

  return {
    customClaims: customClaims,
  };
});


/**
 * Example: A callable function to create a user profile document.
 * This should be called from the client-side after a user successfully signs up.
 * Note: A similar function can be implemented as a Next.js Server Action.
 */
export const createUserProfile = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be logged in to create a profile.");
  }

  const {uid, email} = request.auth.token;
  const {displayName, ageRange} = request.data;
  
  try {
    await admin.firestore().collection("users").doc(uid).set({
      id: uid,
      displayName,
      email,
      role: "member", // Roles are best managed via custom claims
      anonymousMode: false,
      ageRange: ageRange || null,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      photoURL: null,
    });
    logger.info(`Successfully created profile for user: ${uid}`);
    return {status: "success", message: "User profile created."};
  } catch (error) {
    logger.error("Error creating user profile:", error);
    throw new HttpsError("internal", "Failed to create user profile.");
  }
});


/**
 * Example: Background function to increment a comment count on a post.
 * This is a good use case for a Cloud Function as it's a reactive, background task.
 */
export const incrementCommentCount = onDocumentCreated("comments/{commentId}", async (event) => {
  const snapshot = event.data;
  if (!snapshot) {
    logger.info("No data associated with the event");
    return;
  }
  const data = snapshot.data();
  const postId = data.postId;

  if (postId) {
    const postRef = admin.firestore().collection("posts").doc(postId);
    try {
      await postRef.update({commentCount: admin.firestore.FieldValue.increment(1)});
      logger.info(`Incremented comment count on post ${postId}.`);
    } catch (error) {
      logger.error(`Failed to increment comment count on post ${postId}:`, error);
    }
  }
});


/**
 * Example: Callable function for content moderation.
 * Can be triggered by a moderator from the frontend.
 * Note: Also a good candidate for a Next.js Server Action with role checks.
 */
export const moderateContent = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  
  const userRole = request.auth.token.role;
  if (userRole !== "moderator" && userRole !== "admin") {
    throw new HttpsError("permission-denied", "You do not have permission to perform this action.");
  }

  const {targetType, targetId, status} = request.data;
  // Basic validation
  if (!['posts', 'comments'].includes(targetType) || !targetId || !['published', 'flagged', 'removed'].includes(status)) {
    throw new HttpsError("invalid-argument", "Invalid moderation data provided.");
  }
  
  try {
    await admin.firestore().collection(targetType).doc(targetId).update({status: status});
    logger.info(`Moderated ${targetType} ${targetId} to status ${status} by user ${request.auth.uid}.`);
    return {status: "success"};
  } catch (error) {
    logger.error(`Failed to moderate content:`, error);
    throw new HttpsError("internal", "Could not update content status.");
  }
});
