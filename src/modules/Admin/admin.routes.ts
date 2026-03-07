import express from "express";
import { AdminController } from "./admin.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { AdminValidation } from "./admin.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", auth(UserRole.SUPER_ADMIN), AdminController.getAllAdmins);

router.get("/:id", auth(UserRole.SUPER_ADMIN), AdminController.getSingleAdmin);

router.post(
    "/create-admin",
    auth(UserRole.SUPER_ADMIN),
    validateRequest(AdminValidation.createAdmin),
    AdminController.createAdmin
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN),
    validateRequest(AdminValidation.updateAdmin),
    AdminController.updateAdmin
);

router.delete("/:id", auth(UserRole.SUPER_ADMIN), AdminController.deleteAdmin);

export const AdminRoutes = router;
