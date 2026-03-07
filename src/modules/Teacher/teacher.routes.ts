import express from "express";
import { TeacherController } from "./teacher.controller";
import validateRequest from "../../app/middlewares/validationRequest";
import { TeacherValidation } from "./teacher.validation";
import auth from "../../app/middlewares/auth";
import { UserRole } from "@prisma/client";

const router = express.Router();

router.get("/", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), TeacherController.getAllTeachers);

router.get("/:id", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), TeacherController.getSingleTeacher);

router.post(
    "/create-teacher",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(TeacherValidation.createTeacher),
    TeacherController.createTeacher
);

router.patch(
    "/:id",
    auth(UserRole.SUPER_ADMIN, UserRole.ADMIN),
    validateRequest(TeacherValidation.updateTeacher),
    TeacherController.updateTeacher
);

router.delete("/:id", auth(UserRole.SUPER_ADMIN, UserRole.ADMIN), TeacherController.deleteTeacher);

export const TeacherRoutes = router;
