import { z } from "zod";

const createCourse = z.object({
    body: z.object({
        name: z.string({
            required_error: "Name is required",
        }),
        year: z.number({
            required_error: "Year is required",
        }),
    }),
});

const updateCourse = z.object({
    body: z.object({
        name: z.string().optional(),
        year: z.number().optional(),
    }),
});

export const CourseValidation = {
    createCourse,
    updateCourse,
};
