import { z } from "zod";

const createTeacher = z.object({
    body: z.object({
        name: z.string({
            required_error: "Name is required",
        }),
        email: z.string({
            required_error: "Email is required",
        }).email(),
        password: z.string({
            required_error: "Password is required",
        }),
        contactNumber: z.string().optional(),
        designation: z.string().optional(),
        gender: z.enum(["MALE", "FEMALE"]).optional(),
    }),
});

const updateTeacher = z.object({
    body: z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        contactNumber: z.string().optional(),
        designation: z.string().optional(),
        gender: z.enum(["MALE", "FEMALE"]).optional(),
    }),
});

export const TeacherValidation = {
    createTeacher,
    updateTeacher,
};
