import { UserRole } from "@/settings/enums";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { jwtDecode, JwtPayload } from "jwt-decode";
// Initial state for user information

interface UserState {
  userId: string | null;
  name: string | null;
  avatarUrl: string | null;
  email: string | null;
  scope: string[];
  role: UserRole;
}

const initialState: UserState = {
  userId: null,
  name: null,
  avatarUrl: null,
  email: null,
  scope: [],
  role: UserRole.Student,
};

interface CustomJwtPayload extends JwtPayload {
  USER_ID?: string;
  name?: string;
  AVATAR_URL?: string;
  email?: string;
  scope?: string[];
}

const determineUserRole = (scope: string[]): UserRole => {
  if (scope.includes("Admin_read")) return UserRole.Admin;
  if (scope.includes("Supporter_read")) return UserRole.Supporter;
  if (scope.includes("Instructor_read")) return UserRole.Instructor;
  if (scope.includes("User_read")) return UserRole.Student;
  return UserRole.None;
};

// Create the user slice
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Action to update user information
    updateUser(state, action: PayloadAction<Partial<UserState>>) {
      const { userId, name, avatarUrl, email, scope } = action.payload;
      state.userId = userId || state.userId;
      state.name = name || state.name;
      state.avatarUrl = avatarUrl || state.avatarUrl;
      state.email = email || state.email;
      state.scope = scope || state.scope;
      state.role = determineUserRole(state.scope);
    },

    // Action to clear user information (e.g., on logout)
    clearUser(state) {
      state.userId = null;
      state.name = null;
      state.avatarUrl = null;
      state.email = null;
      state.scope = [];
      state.role = UserRole.None;
    },

    initializeUser(state) {
      const token = Cookies.get("_access_token");
      if (token) {
        try {
          const decoded: CustomJwtPayload = jwtDecode<CustomJwtPayload>(token);
          state.userId = decoded.USER_ID || null;
          state.name = decoded.name || null;
          state.avatarUrl = decoded.AVATAR_URL || null;
          state.email = decoded.email || null;
          state.scope = decoded.scope || [];
          state.role = determineUserRole(state.scope);
        } catch (error) {
          console.error("Invalid token:", error);
        }
      }
    },
    updateUserAvatar: (state, action) => {
      if (state) {
        state.avatarUrl = action.payload;
      }
    },
  },
});
// Export actions and reducer
export const { updateUser, clearUser, initializeUser,updateUserAvatar } = userSlice.actions;
export default userSlice.reducer;
