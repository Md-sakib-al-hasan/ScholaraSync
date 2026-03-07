import express from "express";
import { UserController } from "./user.controller";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";
import validateRequest from "../../app/middlewares/validationRequest";
import { UserValidation } from "./user.validation";

const router = express.Router();

router.post(
  "/register",
  validateRequest(UserValidation.createUser), // Usually public or restricted depending on requirement, keep for now.
  UserController.createUser
);



router.get(
  "/",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  validateRequest(UserValidation.getAllUserQuery),
  UserController.getAllUserFromDB
);

router.get(
  "/my-profile",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER, UserRole.TEACHER, UserRole.STUDENT),
  UserController.myProfile
);

router.get(
  "/:id",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.getSingleUserFromDB
);

router.patch(
  "/update-my-profile",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.USER, UserRole.TEACHER, UserRole.STUDENT),
  UserController.updateMyProfile
);

router.patch(
  "/:id/status",
  auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
  UserController.changeProfileStatus
);



export const UserRoutes = router;
