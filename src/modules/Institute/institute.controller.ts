import { StatusCodes } from "http-status-codes";
import catchAsync from "../../app/shared/catchAsync";
import sendResponse from "../../app/shared/sendResponse";
import { InstituteService } from "./institute.service";
import pick from "../../app/shared/pick";

const createInstitute = catchAsync(async (req, res) => {
    const result = await InstituteService.createInstitute(req.body);
    sendResponse(res, {
        statusCode: StatusCodes.CREATED,
        success: true,
        message: "Institute created successfully",
        data: result,
    });
});

const getAllInstitutes = catchAsync(async (req, res) => {
    const filters = pick(req.query, ["searchTerm", "name", "location"]);
    const options = pick(req.query, ["limit", "page", "sortBy", "sortOrder"]);
    const result = await InstituteService.getAllInstitutes(filters, options as any);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Institutes fetched successfully",
        meta: result.meta,
        data: result.data,
    });
});

const getSingleInstitute = catchAsync(async (req, res) => {
    const result = await InstituteService.getSingleInstitute(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Institute fetched successfully",
        data: result,
    });
});

const updateInstitute = catchAsync(async (req, res) => {
    const result = await InstituteService.updateInstitute(req.params.id, req.body);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Institute updated successfully",
        data: result,
    });
});

const deleteInstitute = catchAsync(async (req, res) => {
    const result = await InstituteService.deleteInstitute(req.params.id);
    sendResponse(res, {
        statusCode: StatusCodes.OK,
        success: true,
        message: "Institute deleted successfully",
        data: result,
    });
});

export const InstituteController = {
    createInstitute,
    getAllInstitutes,
    getSingleInstitute,
    updateInstitute,
    deleteInstitute,
};
