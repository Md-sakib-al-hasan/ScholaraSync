import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { AdminService } from "./admin.service";
import pick from "../../app/shared/pick";

const createAdmin = catchAsync(async (req, res) => {
    const result = await AdminService.createAdmin(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Admin created successfully",
        data: result,
    });
});

const getAllAdmins = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "name", "email"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await AdminService.getAllAdmins(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Admins fetched successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleAdmin = catchAsync(async (req, res) => {
    const result = await AdminService.getSingleAdmin(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Admin fetched successfully",
        data: result,
    });
});

const updateAdmin = catchAsync(async (req, res) => {
    const result = await AdminService.updateAdmin(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Admin updated successfully",
        data: result,
    });
});

const deleteAdmin = catchAsync(async (req, res) => {
    const result = await AdminService.deleteAdmin(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Admin deleted successfully",
        data: result,
    });
});

export const AdminController = {
    createAdmin,
    getAllAdmins,
    getSingleAdmin,
    updateAdmin,
    deleteAdmin,
};
