import express from "express";
import { CourseController } from "./course.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { CourseValidation } from "./course.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", CourseController.getAllCourses);
router.get("/:id", CourseController.getSingleCourse);

router.post(
    "/",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(CourseValidation.createCourse),
    CourseController.createCourse
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(CourseValidation.updateCourse),
    CourseController.updateCourse
);

router.delete(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    CourseController.deleteCourse
);

export const CourseRoutes = router;
