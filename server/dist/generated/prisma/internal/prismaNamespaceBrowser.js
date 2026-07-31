import * as runtime from "@prisma/client/runtime/index-browser";
export const Decimal = runtime.Decimal;
export const NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
export const DbNull = runtime.DbNull;
export const JsonNull = runtime.JsonNull;
export const AnyNull = runtime.AnyNull;
export const ModelName = {
    User: 'User',
    Room: 'Room',
    Message: 'Message',
    RoomMember: 'RoomMember'
};
export const TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
export const UserScalarFieldEnum = {
    id: 'id',
    username: 'username',
    isOnline: 'isOnline',
    socketId: 'socketId',
    createdAt: 'createdAt'
};
export const RoomScalarFieldEnum = {
    id: 'id',
    name: 'name',
    type: 'type',
    createdAt: 'createdAt'
};
export const MessageScalarFieldEnum = {
    id: 'id',
    content: 'content',
    senderId: 'senderId',
    roomId: 'roomId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const RoomMemberScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    roomId: 'roomId',
    lastReadAt: 'lastReadAt',
    lastDeliveredAt: 'lastDeliveredAt'
};
export const SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
export const QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
export const NullsOrder = {
    first: 'first',
    last: 'last'
};
//# sourceMappingURL=prismaNamespaceBrowser.js.map