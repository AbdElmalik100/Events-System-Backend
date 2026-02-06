export const serializeError = (error) => ({
    name: error.name,
    message: error.message,
    stack: error.stack
})