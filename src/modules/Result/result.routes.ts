import express from "express";
import { ResultController } from "./result.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { ResultValidation } from "./result.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.TEACHER), ResultController.getAllResults);

// Analytics
router.get("/top-courses", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), ResultController.getTopCoursesPerYear);
router.get("/top-students", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), ResultController.getTopRankingStudents);
router.get("/institute/:instituteId", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), ResultController.getResultsByInstitute);

router.get("/:id", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT), ResultController.getSingleResult);

router.post(
    "/",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.TEACHER),
    validateRequest(ResultValidation.createResult),
    ResultController.createResult
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.TEACHER),
    validateRequest(ResultValidation.updateResult),
    ResultController.updateResult
);

router.delete(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    ResultController.deleteResult
);

export const ResultRoutes = router;
