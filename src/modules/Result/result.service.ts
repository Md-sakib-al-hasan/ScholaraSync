import { Result, Prisma } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";

const createResult = async (data: Prisma.ResultCreateInput): Promise<Result> => {
    const result = await prisma.result.create({
        data,
        include: {
            student: {
                include: {
                    institute: true,
                },
            },
            course: true,
        },
    });
    return result;
};

const getAllResults = async (filters: any, options: IPaginationOptions) => {
    const { page, limit, skip } = paginationHelper.calculatePagination(options);
    const { searchTerm, ...filterData } = filters;

    const andConditions: Prisma.ResultWhereInput[] = [];

    if (searchTerm) {
        // Basic search on grade if needed
        andConditions.push({
            grade: {
                contains: searchTerm,
                mode: "insensitive",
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
        meta: {
            page,
            limit,
            total,
        },
        data: result,
    };
};

const getSingleResult = async (id: string): Promise<Result | null> => {
    const result = await prisma.result.findUnique({
        where: { id },
        include: {
            student: {
                include: {
                    institute: true,
                },
            },
            course: true,
        },
    });
    return result;
};

const updateResult = async (id: string, data: Partial<Result>): Promise<Result> => {
    await prisma.result.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.result.update({
        where: { id },
        data,
        include: {
            student: {
                include: {
                    institute: true,
                },
            },
            course: true,
        },
    });
    return result;
};

const deleteResult = async (id: string): Promise<Result> => {
    await prisma.result.findUniqueOrThrow({
        where: { id },
    });

    const result = await prisma.result.delete({
        where: { id },
    });
    return result;
};

// Complex Queries

const getResultsByInstitute = async (instituteId: string) => {
    const result = await prisma.result.findMany({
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
    return result;
};

const getTopCoursesPerYear = async () => {
    const result = await prisma.course.findMany({
        include: {
            _count: {
                select: { results: true },
            },
        },
        orderBy: {
            results: {
                _count: "desc",
            },
        },
    });

    // Group by year and take top for each year (simplified for now)
    const groupedByYear: any = {};
    result.forEach((course) => {
        if (course.year === null) return; // Skip courses without a year

        if (!groupedByYear[course.year]) {
            groupedByYear[course.year] = course;
        } else if (course._count.results > groupedByYear[course.year]._count.results) {
            groupedByYear[course.year] = course;
        }
    });

    return Object.values(groupedByYear);
};

const getTopRankingStudents = async (limit: number = 10) => {
    const result = await prisma.student.findMany({
        include: {
            results: {
                orderBy: {
                    marks: "desc",
                },
            },
            institute: true,
        },
        orderBy: {
            results: {
                _count: "desc",
            },
        },
        take: limit,
    });

    // Calculate average marks for ranking
    const rankedStudents = result.map((student) => {
        const totalMarks = student.results.reduce((acc, curr) => acc + curr.marks, 0);
        const avgMarks = student.results.length > 0 ? totalMarks / student.results.length : 0;
        return {
            ...student,
            avgMarks,
        };
    });

    return rankedStudents.sort((a, b) => b.avgMarks - a.avgMarks);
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
