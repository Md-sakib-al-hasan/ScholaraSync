import { z } from "zod";

const loginValidationSchema = z.object({
    body: z.object({
        email: z.string({
            required_error: "Email is required",
        }).email(),
        password: z.string({
            required_error: "Password is required",
        }),
    }),
});

const refreshTokenValidationSchema = z.object({
    body: z.object({
        refreshToken: z.string().optional(),
    }),
    cookies: z.object({
        refreshToken: z.string().optional(),
    }),
}).refine((data) => data.body.refreshToken || data.cookies.refreshToken, {
    message: "Refresh token is required",
});

const changePasswordValidationSchema = z.object({
    body: z.object({
        oldPassword: z.string({
            required_error: "Old password is required",
        }),
        newPassword: z.string({
            required_error: "New password is required",
        }),
    }),
});

const forgotPasswordValidationSchema = z.object({
    body: z.object({
        email: z.string({
            required_error: "Email is required",
        }).email(),
    }),
});

const resetPasswordValidationSchema = z.object({
    body: z.object({
        id: z.string({
            required_error: "User ID is required",
        }),
        newPassword: z.string({
            required_error: "New password is required",
        }),
    }),
});

export const AuthValidation = {
    loginValidationSchema,
    refreshTokenValidationSchema,
    changePasswordValidationSchema,
    forgotPasswordValidationSchema,
    resetPasswordValidationSchema,
};
