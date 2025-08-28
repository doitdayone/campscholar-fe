import { configureStore } from "@reduxjs/toolkit";

import { baseApi } from "./queries/base";
import { authAPI } from "./queries/auth";
import auth from "./slices/auth";
import { storageApi } from "./queries/minioStorage";
import { rtkQueryErrorLogger } from "./midleware";
import { userProfileApi } from "./queries/usersMangement";

import userReducer from "@/store/slices/auth/userSlice/userSlice";
import { updateClassroomAPI } from "./queries/classroom";
import { problemApi } from "./queries/problem/sql/problemApi";
import { dataRecordsApi } from "./queries/problem/sql/dataRecordsApi";
import { categoriesApi } from "./queries/problem/sql/categoriesApi";
import { sqlEditorApi } from "./queries/problem/sql/sqlEditorApi";
import { adminfileApi } from "./queries/admin";

export const store = configureStore({
  reducer: {
    [authAPI.reducerPath]: authAPI.reducer, // For auth API
    [storageApi.reducerPath]: storageApi.reducer, // For storage API
    [userProfileApi.reducerPath]: userProfileApi.reducer,
    [updateClassroomAPI.reducerPath]: updateClassroomAPI.reducer,
    [problemApi.reducerPath]: problemApi.reducer,
    [adminfileApi.reducerPath]: adminfileApi.reducer,
    [sqlEditorApi.reducerPath]: sqlEditorApi.reducer,
    [dataRecordsApi.reducerPath]: dataRecordsApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    auth, // For auth slice
    user: userReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(baseApi.middleware) // For base API
      .concat(authAPI.middleware) // For auth API
      .concat(storageApi.middleware) // For storage API
      .concat(userProfileApi.middleware)
      .concat(updateClassroomAPI.middleware)
      .concat(rtkQueryErrorLogger) // For error logging middleware
      .concat(problemApi.middleware)
      .concat(adminfileApi.middleware) // For get excel
      .concat(sqlEditorApi.middleware)
      .concat(dataRecordsApi.middleware)
      .concat(categoriesApi.middleware)
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: { posts: PostsState, comments: CommentsState, users: UsersState }
export type AppDispatch = typeof store.dispatch;
