"use client";
import { Button } from "@/components/core/common/button";
import { DialogFooter } from "@/components/core/common/dialog";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import { useCreateOrUpdateTeamMutation } from "@/store/queries/team";
import { Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface TeamCreateFormProps {
  contestId: string;
  onComplete: () => void;
}

export default function TeamCreateForm({
  contestId,
  onComplete,
}: TeamCreateFormProps) {
  const router = useRouter();
  const [teamName, setTeamName] = useState("");
  const [createOrUpdateTeam, { isLoading }] = useCreateOrUpdateTeamMutation();

  const handleCreateTeam = async () => {
    try {
      const response = await createOrUpdateTeam({
        name: teamName,
        contestId: contestId,
      }).unwrap();

      if (response.success) {
        toast.success("Team created successfully!");
        onComplete();
        setTimeout(() => {
          router.push(`/teams/${response.result}`);
        }, 500);
      } else {
        toast.error("Failed to create team: " + response.message);
      }
    } catch (error) {
      console.error("Error creating team:", error);
      toast.error("An error occurred while creating the team.");
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Nhập tên team */}
      <div className="space-y-2">
        <Label htmlFor="team-name">Team Name</Label>
        <Input
          id="team-name"
          placeholder="Enter your team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
        />
      </div>

      {/* Nút đăng ký */}
      <DialogFooter>
        <Button
          onClick={handleCreateTeam}
          disabled={!teamName || isLoading}
          className="w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Users className="mr-2 h-4 w-4" />
          {isLoading ? "Creating..." : "Create Your Team"}
        </Button>
      </DialogFooter>
    </div>
  );
}
