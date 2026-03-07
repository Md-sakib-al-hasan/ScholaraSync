import { z } from "zod";

const createResult = z.object({
    body: z.object({
        studentId: z.string({
            required_error: "Student ID is required",
        }).uuid("Invalid Student ID format"),
        courseId: z.string({
            required_error: "Course ID is required",
        }).uuid("Invalid Course ID format"),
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
        studentId: z.string().uuid("Invalid Student ID format").optional(),
        courseId: z.string().uuid("Invalid Course ID format").optional(),
        marks: z.number().optional(),
        grade: z.string().optional(),
        year: z.number().optional(),
    }),
});

export const ResultValidation = {
    createResult,
    updateResult,
};
