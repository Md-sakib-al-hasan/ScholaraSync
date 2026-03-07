import { Institute, Prisma } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

const createInstitute = async (data: Prisma.InstituteCreateInput): Promise<Institute> => {
    const result = await prisma.institute.create({
        data,
    });
    return result;
};

const getAllInstitutes = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.InstituteWhereInput[] = [];

    if (searchTerm) {
        andConditions.push({
            OR: ["name", "location"].map((field) => ({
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

    const whereConditions: Prisma.InstituteWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.institute.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
    });

    const total = await prisma.institute.count({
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

const getSingleInstitute = async (id: string): Promise<Institute> => {
    const result = await prisma.institute.findUnique({
        where: { id },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Institute not found");
    }

    return result;
};

const updateInstitute = async (id: string, data: Partial<Institute>): Promise<Institute> => {
    await prisma.institute.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.institute.update({
        where: { id },
        data,
    });
    return result;
};

const deleteInstitute = async (id: string): Promise<Institute> => {
    await prisma.institute.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.institute.delete({
        where: { id },
    });
    return result;
};

export const InstituteService = {
    createInstitute,
    getAllInstitutes,
    getSingleInstitute,
    updateInstitute,
    deleteInstitute,
};
