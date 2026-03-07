import { z } from "zod";

const createResult = z.object({
    body: z.object({
        studentId: z.string({
            required_error: "Student ID is required",
        }),
        courseId: z.string({
            required_error: "Course ID is required",
        }),
        marks: z.number({
            required_error: "Marks are required",
        }),
        grade: z.string({
            required_error: "Grade is required",
        }),
        year: z.number({
            required_error: "Year is required",
        }),
    }),
});

const updateResult = z.object({
    body: z.object({
        studentId: z.string().optional(),
        courseId: z.string().optional(),
        marks: z.number().optional(),
        grade: z.string().optional(),
        year: z.number().optional(),
    }),
});

export const ResultValidation = {
    createResult,
    updateResult,
};
