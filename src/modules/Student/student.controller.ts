import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { StudentService } from "./student.service";
import pick from "../../app/shared/pick";

const createStudent = catchAsync(async (req, res) => {
    const result = await StudentService.createStudent(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Student created successfully",
        data: result,
    });
});

const getAllStudents = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "name", "email", "instituteId"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await StudentService.getAllStudents(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Students fetched successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleStudent = catchAsync(async (req, res) => {
    const result = await StudentService.getSingleStudent(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Student fetched successfully",
        data: result,
    });
});

const updateStudent = catchAsync(async (req, res) => {
    const result = await StudentService.updateStudent(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Student updated successfully",
        data: result,
    });
});

const deleteStudent = catchAsync(async (req, res) => {
    const result = await StudentService.deleteStudent(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Student deleted successfully",
        data: result,
    });
});

export const StudentController = {
    createStudent,
    getAllStudents,
    getSingleStudent,
    updateStudent,
    deleteStudent,
};
