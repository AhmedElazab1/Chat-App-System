export function emitError(socket, message) {
    socket.emit("error", { message });
}
export function callbackError(callback, message) {
    callback({ success: false, message });
}
//# sourceMappingURL=errors.js.map