import { z } from "zod";

const createInstitute = z.object({
    body: z.object({
        name: z.string({
            required_error: "Name is required",
        }),
        email: z.string({
            required_error: "Email is required",
        }).email(),
        contactNumber: z.string({
            required_error: "Contact number is required",
        }),
        location: z.string({
            required_error: "Location is required",
        }),
    }),
});

const updateInstitute = z.object({
    body: z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        contactNumber: z.string().optional(),
        location: z.string().optional(),
    }),
});

export const InstituteValidation = {
    createInstitute,
    updateInstitute,
};
