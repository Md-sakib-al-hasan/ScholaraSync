import { Course, Prisma } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

const createCourse = async (data: Prisma.CourseCreateInput): Promise<Course> => {
    const result = await prisma.course.create({
        data,
    });
    return result;
};

const getAllCourses = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.CourseWhereInput[] = [];

    if (searchTerm) {
        andConditions.push({
            OR: ["name"].map((field) => ({
                [field]: {
                    contains: searchTerm,
                    mode: "insensitive",
                },
            })),
        });
    }

    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.keys(filterData).map((key) => {
                let value = (filterData as any)[key];
                if (["year", "credits"].includes(key)) {
                    value = Number(value);
                }
                return {
                    [key]: {
                        equals: value,
                    },
                };
            }),
        });
    }

    const whereConditions: Prisma.CourseWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.course.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
    });

    const total = await prisma.course.count({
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

const getSingleCourse = async (id: string): Promise<Course> => {
    const result = await prisma.course.findUnique({
        where: { id },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Course not found");
    }

    return result;
};

const updateCourse = async (id: string, data: Partial<Course>): Promise<Course> => {
    await prisma.course.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.course.update({
        where: { id },
        data,
    });
    return result;
};

const deleteCourse = async (id: string): Promise<Course> => {
    await prisma.course.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.course.delete({
        where: { id },
    });
    return result;
};

export const CourseService = {
    createCourse,
    getAllCourses,
    getSingleCourse,
    updateCourse,
    deleteCourse,
};
