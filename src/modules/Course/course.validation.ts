import { z } from "zod";

const createCourse = z.object({
    body: z.object({
        name: z.string({
            required_error: "Name is required",
        }),
        code: z.string({
            required_error: "Code is required",
        }),
        credits: z.number({
            required_error: "Credits are required",
        }),
        year: z.number().optional(),
    }),
});

const updateCourse = z.object({
    body: z.object({
        name: z.string().optional(),
        code: z.string().optional(),
        credits: z.number().optional(),
        year: z.number().optional(),
    }),
});

export const CourseValidation = {
    createCourse,
    updateCourse,
};
