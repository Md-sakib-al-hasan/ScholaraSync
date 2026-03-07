import { Student, Prisma, UserRole } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

const createStudent = async (data: any): Promise<Student> => {
    const { password, ...studentData } = data;

    const isEmailExists = await prisma.user.findUnique({
        where: {
            email: studentData.email,
        },
    });

    if (isEmailExists) {
        throw new Error("Email already exists!");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (transactionClient) => {
        const newUser = await transactionClient.user.create({
            data: {
                email: studentData.email,
                password: hashedPassword,
                role: UserRole.STUDENT,
                name: studentData.name,
                contactNumber: studentData.contactNumber,
            },
        });

        const newStudent = await transactionClient.student.create({
            data: {
                ...studentData,
                userId: newUser.id,
            },
            include: {
                institute: true,
                user: true,
            },
        });

        return newStudent;
    });

    return result;
};

const getAllStudents = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.StudentWhereInput[] = [];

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

    const whereConditions: Prisma.StudentWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.student.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
        include: {
            institute: true,
        },
    });

    const total = await prisma.student.count({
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

const getSingleStudent = async (id: string): Promise<Student> => {
    const result = await prisma.student.findUnique({
        where: { id },
        include: {
            institute: true,
        },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Student not found");
    }

    return result;
};

const updateStudent = async (id: string, data: Partial<Student>): Promise<Student> => {
    await prisma.student.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.student.update({
        where: { id },
        data,
        include: {
            institute: true,
        },
    });
    return result;
};

const deleteStudent = async (id: string): Promise<Student> => {
    const student = await prisma.student.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.$transaction(async (transactionClient) => {
        const deletedStudent = await transactionClient.student.delete({
            where: { id },
        });

        await transactionClient.user.delete({
            where: { id: student.userId },
        });

        return deletedStudent;
    });

    return result;
};

export const StudentService = {
    createStudent,
    getAllStudents,
    getSingleStudent,
    updateStudent,
    deleteStudent,
};
