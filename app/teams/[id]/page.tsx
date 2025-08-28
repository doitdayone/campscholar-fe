"use client";

import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";

const TeamManagementDashboard = dynamic(
  () => import("@/components/core/common/team/team-management-dashboard"),
  { ssr: false },
);

export default function TeamManagementPage() {
  const { id } = useParams() as { id: string };
  const userData = useSelector((state: any) => state.user);
  const userID = userData?.userId;

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-6 text-3xl font-bold">Team Management</h1>
      <TeamManagementDashboard teamId={id} userID={userID} />
    </div>
  );
}
