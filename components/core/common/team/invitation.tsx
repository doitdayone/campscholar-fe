"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import {
  useAcceptInvitationMutation,
  useDeclineInvitationMutation,
  useGetTeamByIdQuery,
} from "@/store/queries/team";
import formatDateTime from "@/utils/dateTime";
import { CalendarDays, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "../badge";
import { Button } from "../button";

interface Invitation {
  id: string;
  teamId: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  isLeader: boolean;
  status: string;
  createdDate: string;
}
interface Involvement {
  id: string;
  teamId: string;
  memberId: string;
  memberCode: string;
  memberName: string;
  isLeader: boolean;
  status: string;
}
export function TeamCard({
  invitation,
  refetchInvitations,
  refetchTeams,
}: {
  invitation: Invitation;
  refetchInvitations: () => void;
  refetchTeams: () => void;
}) {
  const { data: teamDetails } = useGetTeamByIdQuery(invitation.teamId, {
    skip: !invitation.teamId,
  });

  const [acceptInvitation] = useAcceptInvitationMutation();
  const [declineInvitation] = useDeclineInvitationMutation();

  const leader = teamDetails?.result?.involvements.find(
    (member: Involvement) => member.isLeader,
  );

  const handleAcceptInvitation = async (teamId: string, memberId: string) => {
    try {
      var result = await acceptInvitation({ teamId, memberId }).unwrap();
      if (result.errorCode) {
        toast.error(result.message);
      } else {
        toast.success(`You have joined the team successfully.`);
      }
      await refetchTeams();
      await refetchInvitations();
    } catch (error) {
      toast.error("Failed to accept the invitation.");
    }
  };

  const handleDeclineInvitation = async (teamId: string, memberId: string) => {
    try {
      var result = await declineInvitation({ teamId, memberId }).unwrap();
      if (result.errorCode) {
        toast.error(result.message);
      } else {
        toast.success(`You have declined the invitation.`);
      }
      await refetchTeams();
      await refetchInvitations();
    } catch (error) {
      toast.error("Failed to decline the invitation.");
    }
  };

  return (
    <Card key={invitation.id}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>{teamDetails?.result?.name || "Unknown Team"}</CardTitle>
            <CardDescription className="mt-1">
              {teamDetails?.result?.contestName || "Unknown Contest"}
            </CardDescription>
          </div>
          <Badge className="bg-yellow-500">Pending</Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <Users className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>
              Team leader:{" "}
              <span className="font-medium">
                {leader?.memberName || "Unknown"}
              </span>
            </span>
          </div>
          <div className="flex items-center">
            <CalendarDays className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>
              Invited on:{" "}
              <span className="font-medium">
                {formatDateTime(invitation.createdDate)}
              </span>
            </span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t bg-muted/50 pt-3">
        <div className="flex w-full items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              handleDeclineInvitation(invitation.teamId, invitation.memberId)
            }
          >
            Decline
          </Button>
          <Button
            size="sm"
            onClick={() =>
              handleAcceptInvitation(invitation.teamId, invitation.memberId)
            }
          >
            Accept
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
