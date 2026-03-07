import { Teacher, Prisma, UserRole } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

const createTeacher = async (data: any): Promise<Teacher> => {
    const { password, ...teacherData } = data;

    const isEmailExists = await prisma.user.findUnique({
        where: {
            email: teacherData.email,
        },
    });

    if (isEmailExists) {
        throw new Error("Email already exists!");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (transactionClient) => {
        const newUser = await transactionClient.user.create({
            data: {
                email: teacherData.email,
                password: hashedPassword,
                role: UserRole.TEACHER,
                name: teacherData.name,
                contactNumber: teacherData.contactNumber,
            },
        });

        const newTeacher = await transactionClient.teacher.create({
            data: {
                ...teacherData,
                userId: newUser.id,
            },
            include: {
                user: true,
            },
        });

        return newTeacher;
    });

    return result;
};

const getAllTeachers = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.TeacherWhereInput[] = [];

    if (searchTerm) {
        andConditions.push({
            OR: ["name", "email"].map((field) => ({
                [field]: {
                    contains: searchTerm,
                    mode: "insensitive",
                },
            })),
        });
    }

    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.keys(filterData).map((key) => ({
                [key]: {
                    equals: (filterData as any)[key],
                },
            })),
        });
    }

    const whereConditions: Prisma.TeacherWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.teacher.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
        include: {
            user: true,
        },
    });

    const total = await prisma.teacher.count({
        where: whereConditions,
    });

    return {
        meta: {
            page,
            limit,
            total,
        },
        data: result,
    };
};

const getSingleTeacher = async (id: string): Promise<Teacher> => {
    const result = await prisma.teacher.findUnique({
        where: { id },
        include: {
            user: true,
        },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Teacher not found");
    }

    return result;
};

const updateTeacher = async (id: string, data: Partial<Teacher>): Promise<Teacher> => {
    await prisma.teacher.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.teacher.update({
        where: { id },
        data,
        include: {
            user: true,
        },
    });
    return result;
};

const deleteTeacher = async (id: string): Promise<Teacher> => {
    const teacher = await prisma.teacher.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.$transaction(async (transactionClient) => {
        const deletedTeacher = await transactionClient.teacher.delete({
            where: { id },
        });

        await transactionClient.user.delete({
            where: { id: teacher.userId },
        });

        return deletedTeacher;
    });

    return result;
};

export const TeacherService = {
    createTeacher,
    getAllTeachers,
    getSingleTeacher,
    updateTeacher,
    deleteTeacher,
};
