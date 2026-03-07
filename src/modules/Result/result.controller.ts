import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { ResultService } from "./result.service";
import pick from "../../app/shared/pick";



const createResult = catchAsync(async (req, res) => {
    const result = await ResultService.createResult(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Academic record instantiated successfully.",
        data: result,
    });
});

const getAllResults = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "studentId", "courseId", "grade", "instituteId"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await ResultService.getAllResults(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Result set retrieved successfully.",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleResult = catchAsync(async (req, res) => {
    const result = await ResultService.getSingleResult(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Record details fetched.",
        data: result,
    });
});

const updateResult = catchAsync(async (req, res) => {
    const result = await ResultService.updateResult(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Academic record mutation successful.",
        data: result,
    });
});

const deleteResult = catchAsync(async (req, res) => {
    const result = await ResultService.deleteResult(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Academic record purged successfully.",
        data: result,
    });
});

const getResultsByInstitute = catchAsync(async (req, res) => {
    const result = await ResultService.getResultsByInstitute(req.params.instituteId);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Aggregate institute results retrieved.",
        data: result,
    });
});

const getTopCoursesPerYear = catchAsync(async (req, res) => {
    const result = await ResultService.getTopCoursesPerYear();
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Historical course performance analytics fetched.",
        data: result,
    });
});

const getTopRankingStudents = catchAsync(async (req, res) => {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const result = await ResultService.getTopRankingStudents(limit);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Leaderboard data successfully generated.",
        data: result,
    });
});

export const ResultController = {
    createResult,
    getAllResults,
    getSingleResult,
    updateResult,
    deleteResult,
    getResultsByInstitute,
    getTopCoursesPerYear,
    getTopRankingStudents,
};
