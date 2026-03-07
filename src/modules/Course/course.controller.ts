import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { CourseService } from "./course.service";
import pick from "../../app/shared/pick";

const createCourse = catchAsync(async (req, res) => {
    const result = await CourseService.createCourse(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Course created successfully",
        data: result,
    });
});

const getAllCourses = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "name", "year"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await CourseService.getAllCourses(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Courses fetched successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleCourse = catchAsync(async (req, res) => {
    const result = await CourseService.getSingleCourse(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Course fetched successfully",
        data: result,
    });
});

const updateCourse = catchAsync(async (req, res) => {
    const result = await CourseService.updateCourse(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Course updated successfully",
        data: result,
    });
});

const deleteCourse = catchAsync(async (req, res) => {
    const result = await CourseService.deleteCourse(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Course deleted successfully",
        data: result,
    });
});

export const CourseController = {
    createCourse,
    getAllCourses,
    getSingleCourse,
    updateCourse,
    deleteCourse,
};
