import {
  PersonIcon,
  FileIcon,
  StarIcon,
  BookmarkIcon,
} from "@radix-ui/react-icons";
import AnalyticsCard from "./AnalyticsCard";
import {
  useGetTotalUsersQuery,
  useGetTotalSubmissionsQuery,
  useGetTotalContestsQuery,
  useGetTotalClassroomsQuery,
} from "@/store/queries/admin";

export default function SummarySection() {
  const { data: users, isLoading: isLoadingUsers } = useGetTotalUsersQuery();
  const { data: submissions, isLoading: isLoadingSubmissions } =
    useGetTotalSubmissionsQuery();
  const { data: contests, isLoading: isLoadingContests } =
    useGetTotalContestsQuery();
  const { data: classrooms, isLoading: isLoadingClassrooms } =
    useGetTotalClassroomsQuery();

  const formatNumber = (n?: number) =>
    typeof n === "number" ? n.toLocaleString() : "—";

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
      <AnalyticsCard
        title="Total Users"
        value={formatNumber(users)}
        icon={<PersonIcon className="h-6 w-6" />}
      />
      <AnalyticsCard
        title="Total Submissions"
        value={formatNumber(submissions)}
        icon={<FileIcon className="h-6 w-6" />}
      />
      <AnalyticsCard
        title="Total Contests"
        value={formatNumber(contests)}
        icon={<StarIcon className="h-6 w-6" />}
      />
      <AnalyticsCard
        title="Total Classrooms"
        value={formatNumber(classrooms)}
        icon={<BookmarkIcon className="h-6 w-6" />}
      />
    </div>
  );
}
