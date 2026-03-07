import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { TeacherService } from "./teacher.service";
import pick from "../../app/shared/pick";

const createTeacher = catchAsync(async (req, res) => {
    const result = await TeacherService.createTeacher(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Teacher created successfully",
        data: result,
    });
});

const getAllTeachers = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "name", "email"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await TeacherService.getAllTeachers(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Teachers fetched successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleTeacher = catchAsync(async (req, res) => {
    const result = await TeacherService.getSingleTeacher(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Teacher fetched successfully",
        data: result,
    });
});

const updateTeacher = catchAsync(async (req, res) => {
    const result = await TeacherService.updateTeacher(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Teacher updated successfully",
        data: result,
    });
});

const deleteTeacher = catchAsync(async (req, res) => {
    const result = await TeacherService.deleteTeacher(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Teacher deleted successfully",
        data: result,
    });
});

export const TeacherController = {
    createTeacher,
    getAllTeachers,
    getSingleTeacher,
    updateTeacher,
    deleteTeacher,
};
