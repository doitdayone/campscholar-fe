const prefixAuth: string = "/core";
const prefixBase: string = "/api";
const prefixOther: string = "/api/core";
const prefixApiAuth: string = `/api/core`;

const prefixUser: string = "/api";
const endpointAuth = {
  SIGN_IN: `${prefixUser}/Identity/login`,
  VERIFY_TOKEN: `token/verify/`,
  SIGN_UP: `${prefixUser}/Identity/register`,
  EMAIL: `${prefixUser}/Identity/verify-mail`,
  LOGIN_GOOGLE: `${prefixUser}/Identity/login-google`,
  GENERATE_RESET_PASSOWRD_TOKEN: `${prefixUser}/Identity/generate-reset-password-token`,
  RESET_PASSWORD: `${prefixUser}/Identity/reset-password`,
};

const endpointUsersManagement = {
  GET_ALL_USERS: `${prefixBase}/user-managements/`,
  GET_USER_PROFILE: `${prefixBase}/Profile/`,
  UPDATE_USER_PROFILE: `${prefixBase}/Profile/update-profile`,
};

const endpointProblem = {
  GET_ALL_PROBLEMS: `${prefixBase}/problems`,
  CREATE_SQL_RESOURCE: `${prefixBase}/problems/create-schema`,
  CREATE_SQL_RECORD: `${prefixBase}/problems/insert-data`,
  GET_ALL_PROBLEMS_BY_TOPIC: `${prefixBase}/problems/by-topic/{topicId}`,
  GET_PROBLEM_BY_ID: `${prefixBase}/problems/{id}`,
  CREATE_OR_UPDATE_PROBLEM: `${prefixBase}/problems`,
  DELETE_PROBLEM: `${prefixBase}/problems/{id}`,
  GET_ALL_PROBLEM_ASSIGNABLE_Topic: `${prefixBase}/problems/assignable-for-topic/{topicId}`,
  GET_ALL_PROBLEM_ASSIGNABLE_CONTEST: `${prefixBase}/problems/assignable-for-contest/{contestId}`,
  GET_ALL_PROBLEM_EXAMMODE: `${prefixBase}/problems/by-contest/{contestId}`,
};

const endpointTopic = {
  GET_ALL_TOPICS_BY_INSTRUCTOR: `${prefixBase}/topics/by-instructor/{instructorId}`,
  GET_ALL_TOPICS: `${prefixBase}/topics`,
  GET_TOPIC_BY_ID: `${prefixBase}/topics/{id}`,
  CREATE_OR_UPDATE_TOPIC: `${prefixBase}/topics`,
  DELETE_TOPIC: `${prefixBase}/topics/{id}`,
  IMPORT_PROBLEMS: `${prefixBase}/topics/{topicId}/import-problems`,
  GET_ALL_TOPIC_ASSIGNABLE: `${prefixBase}/topics/assignable/{classId}`,
  REMOVE_PROBLEM_FROM_TOPIC: `${prefixBase}/topics/{topicId}/remove-problem`,
};
export const endpointGrading = {
  SUBMIT_CODE: `${prefixBase}/submissions/submit`,
  SUBMIT_CODE_SQL: `${prefixBase}/submissions/sql-submit`,
  RUN_CODE: `${prefixBase}/submissions/run`,
  GET_SUBMISSION_HISTORIES: "/api/submissions/histories",
  GET_SUBMISSION_BY_ID: "/api/submissions/histories/{id}",
};

const endpointCategory = {
  GET_ALL_CATEGORY: `${prefixUser}/categories`,
};

const endpointTestcase = {
  CREATEORUPDATE_TESTCASE: `${prefixUser}/testcases`,
  GET_TESTCASE_BY_PROBLEMID: `${prefixUser}/testcases/public-by-problem`,
  GET_ALL_TESTCASE_BY_PROBLEM: `${prefixUser}/testcases/all-by-problem`,
  DELETE_TESTCASE_BY_ID: `${prefixUser}/testcases/{id}`,
};

const endpointScheduleManagement = {};

const endpointContest = {
  GET_ALL_CONTESTS: `${prefixBase}/contests`,
  GET_CONTEST_BY_ID: `${prefixBase}/contests/{id}`,
  CREATE_OR_UPDATE_CONTEST: `${prefixBase}/contests`,
  DELETE_CONTEST: `${prefixBase}/contests/{id}`,
  IMPORT_PROBLEMS_CONTEST: `${prefixBase}/contests/{contestId}/import-problems`,
  REMOVE_PROBLEM_FROM_CONTEST: `${prefixBase}/contests/{contestId}/remove-problem`,
  GET_LEADERBOARD: `${prefixBase}/contests/{id}/leaderboard`,
  GET_ANALYSIS: `${prefixBase}/contests/{id}/analysis`,
  GET_ROLE: `${prefixBase}/contests/{id}/role`,
};

const endpointClassroom = {
  CREATE_OR_UPDATE_CLASSROOM: `${prefixBase}/classrooms`,
  GET_CLASSROOM_BY_ID: `${prefixBase}/classrooms/{id}`,
  GET_ALL_CLASSROOMS: `${prefixBase}/classrooms`,
  GET_ALL_CLASSROOM_STUDENTS: `${prefixBase}/classrooms/student-in-class/{id}`,
  DELETE_CLASSROOM_STUDENT: `${prefixBase}/classrooms/remove-student/{id}`,
  GET_CLASSES: `${prefixBase}/classrooms/preview-list-by-student`,
  GET_CLASSES_BY_INSTRUCTOR: `${prefixBase}/classrooms/preview-list-by-instructor`,
  IMPORT_STUDENT_BY_EXCEL: `${prefixBase}/classrooms/import-students/{id}`,
  GET_CLASSROOM_WITH_TOPICS_BY_ID: `${prefixBase}/classrooms/with-topics/{id}`,
  GET_CLASSROOM_WITH_STUDENTS_PERFORMANCE_BY_ID: `${prefixBase}/classrooms/with-students-performance/{id}`,
  GET_CLASSROOM_STUDENTS_PROGRESS_FOR_INSTRUCTOR: `${prefixBase}/classrooms/{id}/topic-progress`,
  GET_CLASSROOM_STUDENT_SUBMISSIONS_FOR_INSTRUCTOR: `${prefixBase}/classrooms/{classroomId}/student-progress/{studentId}`,
  GET_TOPICS: `${prefixBase}/classrooms/topic-list-by-student`,
  GET_LEADERBOARD: `${prefixBase}/classrooms/leaderboard`,
  EXPORT_CLASSROOM_SCORES: `${prefixBase}/classrooms/{id}/export-scores`,
};

const endpointSubmissions = {
  GET_SUBMISSION_DETAILS: `${prefixBase}/submissions/class-manage-submission`,
  GET_SUBMISSION_SCORE_FEEDBACK: `${prefixBase}/submissions/{submissionId}/score-feedback`,
  UPDATE_SUBMISSION_SCORE: `${prefixBase}/submissions/{submissionId}/update-score`,
  UPDATE_SUBMISSION_FEEDBACK: `${prefixBase}/submissions/{submissionId}/update-feedback`,
};

const endpointAdmin = {
  REGISTER_AUTO_EXCEL: `${prefixBase}/identity/register-auto-excel`,
  GET_ALL_ACCOUNTS: `${prefixBase}/identity/accounts`, // GET
  DELETE_ACCOUNT: `${prefixBase}/identity/accounts`, // DELETE
  RESTORE_ACCOUNT: `${prefixBase}/identity/restore`, // PUT
  CREATE_ACCOUNT: `${prefixBase}/identity/register`,
  GET_TOTAL_USERS: `${prefixBase}/profile/total-users`,
  GET_TOTAL_SUBMISSIONS: `${prefixBase}/submissions/total`,
  GET_TOTAL_CONTESTS: `${prefixBase}/contests/total`,
  GET_TOTAL_CLASSROOMS: `${prefixBase}/classrooms/total`,
  CONTEST_OVERVIEW: `${prefixBase}/contests/overview`,
  USER_ACTIVITY: `${prefixBase}/submissions/user-activity`,
  LANGUAGE_INSIGHTS: `${prefixBase}/submissions/language-insights`,
  DIFFICULTY_INSIGHTS: `${prefixBase}/problems/difficulty-insights`,
  TOP_INSTRUCTORS: `${prefixBase}/profile/top-instructors`,
};

const endpointTeam = {
  CREATE_OR_UPDATE_TEAM: `${prefixBase}/teams`,
  GET_TEAM_BY_ID: `${prefixBase}/teams/{id}`,
  LEAVE_TEAM: `${prefixBase}/team-involvements/leave`,
  REMOVE_TEAM_MEMBER: `${prefixBase}/team-involvements/kick`,
  INVITE_MEMBER: `${prefixBase}/team-involvements`,
  GET_USER_TEAMS: `${prefixBase}/teams/student`,
  GET_INVITATIONS: `${prefixBase}/team-involvements/invitations`,
  ACCEPT_INVITATION: `${prefixBase}/team-involvements/accept`,
  DECLINE_INVITATION: `${prefixBase}/team-involvements/decline`,
  DELETE_TEAM: `${prefixBase}/teams/{id}`,
  GET_TEAM_FOR_CONTEST: `${prefixBase}/teams/contest/{contestId}`,
  GET_AVAILABLE_USERS: `${prefixBase}/teams/available-users`,
  REGISTER_CONTEST: `${prefixBase}/teams/contest`,
};

const endpointNotification = {
  GET_NOTIFICATIONS: `${prefixBase}/notifications`,
  SEND_CONTEST_NOTIFICATION: `${prefixBase}/contests/{contestId}/send-notification`,
  GET_NOTIFICATION_HISTORIES: `${prefixBase}/contests/{contestId}/notification-history`,
  READ_NOTIFICATION: `${prefixBase}/notifications/{notificationId}/read`,
};

const endpointClassroomTopic = {
  IMPORT_TOPIC: `${prefixBase}/classroomtopics/assign-topic-to-classroom/{classroomId}`,
  REMOVE_TOPIC_FROM_CLASS: `${prefixBase}/classroomtopics/remove-topic-from-classroom/{classroomId}`,
};

export {
  endpointAdmin,
  endpointAuth,
  endpointCategory,
  endpointClassroom,
  endpointClassroomTopic,
  endpointContest,
  endpointNotification,
  endpointProblem,
  endpointScheduleManagement,
  endpointSubmissions,
  endpointTeam,
  endpointTestcase,
  endpointTopic,
  endpointUsersManagement,
};
