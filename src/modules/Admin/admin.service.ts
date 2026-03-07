import { Admin, Prisma, UserRole } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

const createAdmin = async (data: any): Promise<Admin> => {
    const { password, ...adminData } = data;

    const isEmailExists = await prisma.user.findUnique({
        where: {
            email: adminData.email,
        },
    });

    if (isEmailExists) {
        throw new Error("Email already exists!");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (transactionClient) => {
        const newUser = await transactionClient.user.create({
            data: {
                email: adminData.email,
                password: hashedPassword,
                role: UserRole.ADMIN,
                name: adminData.name,
                contactNumber: adminData.contactNumber,
            },
        });

        const newAdmin = await transactionClient.admin.create({
            data: {
                ...adminData,
                userId: newUser.id,
            },
            include: {
                user: true,
            },
        });

        return newAdmin;
    });

    return result;
};

const getAllAdmins = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.AdminWhereInput[] = [];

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

    const whereConditions: Prisma.AdminWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.admin.findMany({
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

    const total = await prisma.admin.count({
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

const getSingleAdmin = async (id: string): Promise<Admin> => {
    const result = await prisma.admin.findUnique({
        where: { id },
        include: {
            user: true,
        },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Admin not found");
    }

    return result;
};

const updateAdmin = async (id: string, data: Partial<Admin>): Promise<Admin> => {
    await prisma.admin.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.admin.update({
        where: { id },
        data,
        include: {
            user: true,
        },
    });
    return result;
};

const deleteAdmin = async (id: string): Promise<Admin> => {
    const admin = await prisma.admin.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.$transaction(async (transactionClient) => {
        const deletedAdmin = await transactionClient.admin.delete({
            where: { id },
        });

        await transactionClient.user.delete({
            where: { id: admin.userId },
        });

        return deletedAdmin;
    });

    return result;
};

export const AdminService = {
    createAdmin,
    getAllAdmins,
    getSingleAdmin,
    updateAdmin,
    deleteAdmin,
};
