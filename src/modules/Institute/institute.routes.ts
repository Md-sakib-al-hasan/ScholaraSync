import express from "express";
import { InstituteController } from "./institute.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { InstituteValidation } from "./institute.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", InstituteController.getAllInstitutes);
router.get("/:id", InstituteController.getSingleInstitute);

router.post(
    "/",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(InstituteValidation.createInstitute),
    InstituteController.createInstitute
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(InstituteValidation.updateInstitute),
    InstituteController.updateInstitute
);

router.delete(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    InstituteController.deleteInstitute
);

export const InstituteRoutes = router;
