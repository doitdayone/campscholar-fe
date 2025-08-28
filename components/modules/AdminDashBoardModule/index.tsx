import ContestOverview from "./ContestOverview";
import LanguageInsights from "./LanguageInsights";
import SummarySection from "./SummarySection";
import TopInstructors from "./TopInstructors";
import UserActivity from "./UserActivity";

export default function PlatformAnalytics() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="container mx-auto px-4 py-8">
        <SummarySection />
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <ContestOverview />
          <UserActivity />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <LanguageInsights />
          <TopInstructors />
        </div>
      </div>
    </div>
  );
}
