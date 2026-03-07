import { Result, Prisma } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";


const createResult = async (data: Prisma.ResultCreateInput): Promise<Result> => {
    return await prisma.result.create({
        data,
        include: {
            student: {
                include: { institute: true },
            },
            course: true,
        },
    });
};


const getAllResults = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, instituteId, ...filterData } = filters;

    const andConditions: Prisma.ResultWhereInput[] = [];

    if (searchTerm) {
        andConditions.push({
            grade: {
                contains: searchTerm,
                mode: "insensitive",
            },
        });
    }

    if (instituteId) {
        andConditions.push({
            student: {
                instituteId: instituteId,
            },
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

    const whereConditions: Prisma.ResultWhereInput =
        andConditions.length > 0 ? { AND: andConditions } : {};

    const result = await prisma.result.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy:
            options.sortBy && options.sortOrder
                ? { [options.sortBy]: options.sortOrder }
                : { createdAt: "desc" },
        include: {
            student: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    institute: true,
                },
            },
            course: true,
        },
    });

    const total = await prisma.result.count({
        where: whereConditions,
    });

    return {
        meta: { page, limit, total },
        data: result,
    };
};


const getSingleResult = async (id: string): Promise<Result> => {
    const result = await prisma.result.findUnique({
        where: { id },
        include: {
            student: {
                include: { institute: true },
            },
            course: true,
        },
    });

    if (!result) {
        throw new AppError(StatusCodes.NOT_FOUND, "Result profile not found.");
    }

    return result;
};


const updateResult = async (id: string, data: Partial<Result>): Promise<Result> => {
    await prisma.result.findUniqueOrThrow({
        where: { id },
    });

    return await prisma.result.update({
        where: { id },
        data,
        include: {
            student: {
                include: { institute: true },
            },
            course: true,
        },
    });
};


const deleteResult = async (id: string): Promise<Result> => {
    await prisma.result.findUniqueOrThrow({
        where: { id },
    });

    return await prisma.result.delete({
        where: { id },
    });
};


const getResultsByInstitute = async (instituteId: string) => {
    return await prisma.result.findMany({
        where: {
            student: {
                instituteId: instituteId,
            },
        },
        include: {
            student: true,
            course: true,
        },
    });
};


const getTopCoursesPerYear = async () => {
    // 1. Group results by year and courseId to find result counts
    const aggregations = await prisma.result.groupBy({
        by: ["year", "courseId"],
        _count: {
            _all: true,
        },
        orderBy: {
            year: "desc",
        },
    });

    // 2. Find the top course for each year
    const topPerYear: Record<number, { courseId: string; count: number }> = {};
    aggregations.forEach((agg) => {
        if (!topPerYear[agg.year] || agg._count._all > topPerYear[agg.year].count) {
            topPerYear[agg.year] = {
                courseId: agg.courseId,
                count: agg._count._all,
            };
        }
    });

    // 3. Fetch course details for the winners
    const winners = await Promise.all(
        Object.entries(topPerYear).map(async ([year, data]) => {
            const course = await prisma.course.findUnique({
                where: { id: data.courseId },
            });
            return {
                ...course,
                _count: { results: data.count },
            };
        })
    );

    return winners;
};


const getTopRankingStudents = async (limit: number = 10) => {
    // 1. Efficiently aggregate average marks per student in DB
    const aggregations = await prisma.result.groupBy({
        by: ["studentId"],
        _avg: {
            marks: true,
        },
        orderBy: {
            _avg: {
                marks: "desc",
            },
        },
        take: limit,
    });

    // 2. Fetch full student and institute details for the top ranked students
    const rankedStudents = await Promise.all(
        aggregations.map(async (agg) => {
            const student = await prisma.student.findUnique({
                where: { id: agg.studentId },
                include: {
                    institute: true,
                    results: {
                        orderBy: { marks: "desc" },
                        take: 5, // Just for preview
                    },
                },
            });
            return {
                ...student,
                avgMarks: agg._avg.marks || 0,
            };
        })
    );

    return rankedStudents;
};

export const ResultService = {
    createResult,
    getAllResults,
    getSingleResult,
    updateResult,
    deleteResult,
    getResultsByInstitute,
    getTopCoursesPerYear,
    getTopRankingStudents,
};
