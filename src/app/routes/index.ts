import express from "express";
import { AuthRoutes } from "../../modules/Auth/auth.routes";
import { UserRoutes } from "../../modules/User/user.routes";
import { StudentRoutes } from "../../modules/Student/student.routes";
import { AdminRoutes } from "../../modules/Admin/admin.routes";
import { TeacherRoutes } from "../../modules/Teacher/teacher.routes";
import { ResultRoutes } from "../../modules/Result/result.routes";
import { InstituteRoutes } from "../../modules/Institute/institute.routes";
import { CourseRoutes } from "../../modules/Course/course.routes";


const router = express.Router();

const moduleRoutes: { path: string; route: any }[] = [
    {
        path: '/auth',
        route: AuthRoutes
    },
    {
        path: '/user',
        route: UserRoutes
    },
    {
        path: '/students',
        route: StudentRoutes
    },
    {
        path: '/admins',
        route: AdminRoutes
    },
    {
        path: '/teachers',
        route: TeacherRoutes
    },
    {
        path: '/results',
        route: ResultRoutes
    },
    {
        path: '/institutes',
        route: InstituteRoutes
    },
    {
        path: '/courses',
        route: CourseRoutes
    }

];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
