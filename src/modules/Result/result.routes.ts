import express from "express";
import { ResultController } from "./result.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { ResultValidation } from "./result.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", ResultController.getAllResults);

// Analytics
router.get("/top-courses", ResultController.getTopCoursesPerYear);
router.get("/top-students", ResultController.getTopRankingStudents);
router.get("/institute/:instituteId", ResultController.getResultsByInstitute);

router.get("/:id", ResultController.getSingleResult);

router.post(
    "/",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(ResultValidation.createResult),
    ResultController.createResult
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(ResultValidation.updateResult),
    ResultController.updateResult
);

router.delete(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    ResultController.deleteResult
);

export const ResultRoutes = router;
