import { z } from "zod";

const createStudent = z.object({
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
        gender: z.enum(["MALE", "FEMALE"]).optional(),
        instituteId: z.string({
            required_error: "Institute ID is required",
        }).uuid("Invalid Institute ID format"),
    }),
});

const updateStudent = z.object({
    body: z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        contactNumber: z.string().optional(),
        gender: z.enum(["MALE", "FEMALE"]).optional(),
        instituteId: z.string().uuid("Invalid Institute ID format").optional(),
    }),
});

export const StudentValidation = {
    createStudent,
    updateStudent,
};
