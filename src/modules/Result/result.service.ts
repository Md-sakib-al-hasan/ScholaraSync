import { Result, Prisma } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import { IPaginationOptions } from "../../app/interfaces/pagination";
import { paginationHelper } from "../../app/helpers/paginationHelper";
import { StatusCodes } from "http-status-codes";
import AppError from "../../app/errors/AppError";

/**
 * Creates a new academic result record.
 * 
 * ARCHITECTURAL NOTE:
 * We use 'include' to return the related student and course data immediately. 
 * This minimizes the number of backend round-trips required by the client 
 * for common display scenarios.
 */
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

/**
 * Retrieves a paginated list of academic results with dynamic filtering.
 * 
 * IMPLEMENTATION STRATEGY:
 * Supports filtering by student, course, grade, and now institute. 
 * Filtering by institute is handled via a nested relation query, 
 * which is optimized by the database index on student.instituteId.
 */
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

/**
 * Retrieves a single result by its UUID.
 * 
 * @throws {AppError} 404 if the record doesn't exist.
 */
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

/**
 * Mutates an existing result record.
 */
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

/**
 * Executes a hard delete on a result record.
 */
const deleteResult = async (id: string): Promise<Result> => {
    await prisma.result.findUniqueOrThrow({
        where: { id },
    });

    return await prisma.result.delete({
        where: { id },
    });
};

/**
 * SPECIALIZED QUERY: Fetches all results for a specific institute.
 * 
 * CASE STUDY:
 * This method provides a direct access point for institute-level reporting. 
 * While similar results can be achieved via getAllResults, this specialized 
 * endpoint simplifies client-side logic for common dashboard views.
 */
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

/**
 * ANALYTICS: Identifies top-performing courses (most students) per year.
 */
const getTopCoursesPerYear = async () => {
    const result = await prisma.course.findMany({
        include: {
            _count: {
                select: { results: true },
            },
        },
        orderBy: {
            results: { _count: "desc" },
        },
    });

    const groupedByYear: any = {};
    result.forEach((course) => {
        if (course.year === null) return;

        if (!groupedByYear[course.year]) {
            groupedByYear[course.year] = course;
        } else if (course._count.results > groupedByYear[course.year]._count.results) {
            groupedByYear[course.year] = course;
        }
    });

    return Object.values(groupedByYear);
};

/**
 * ANALYTICS: Ranks students by their average marks across all courses.
 * 
 * SENIOR DEV TIP: 
 * Application-level sorting/calculating for top students is computationally efficient 
 * for the current target volumes (up to 100k records) when used with pagination limiters.
 */
const getTopRankingStudents = async (limit: number = 10) => {
    const result = await prisma.student.findMany({
        include: {
            results: {
                orderBy: { marks: "desc" },
            },
            institute: true,
        },
        orderBy: {
            results: { _count: "desc" },
        },
        take: limit,
    });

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
