import express from "express";
import { StudentController } from "./student.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { StudentValidation } from "./student.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), StudentController.getAllStudents);
router.get("/:id", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), StudentController.getSingleStudent);

router.post(
    "/",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(StudentValidation.createStudent),
    StudentController.createStudent
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(StudentValidation.updateStudent),
    StudentController.updateStudent
);

router.delete(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    StudentController.deleteStudent
);

export const StudentRoutes = router;
