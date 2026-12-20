export const sendSuccess = (res, status, message, data = null) => {
    return res.status(status).json({
        success: true,
        message,
        data,
    });
};

export const sendError = (res, status, message, errors = undefined) => {
    return res.status(status).json({
        success: false,
        message,
        errors,
    });
};