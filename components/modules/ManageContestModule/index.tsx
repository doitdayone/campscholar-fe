import { Button } from "@/components/core/common/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { BUCKET_TYPE } from "@/settings/bucketType";
import {
  useCreateOrUpdateContestMutation,
  useGetContestByIdQuery,
} from "@/store/queries/contest";
import { useUploadFileMutation } from "@/store/queries/minioStorage";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import ContestInfo from "./ContestInfo";
import { ContestNotificationTab } from "./ContestNotificationTab";
import LandingPageEditor from "./LandingPageEditor";
import ListProblemsInContestPage from "./ListProblemsInContest";

const CreateContestSchema = z
  .object({
    name: z.string().min(1, "Contest name is required"),
    startTime: z.string().min(1, "Start time is required"),
    endTime: z.string().min(1, "End time is required"),
    registrationDeadline: z
      .string()
      .min(1, "Registration deadline is required"),
    participantType: z.number().min(0).max(1),
    landingPageFileName: z.string().optional(),
    teamSize: z.number().optional(),
    landingPageContent: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.participantType === 0) {
      if (!data.teamSize || data.teamSize < 2 || data.teamSize > 5) {
        ctx.addIssue({
          code: "custom",
          message: "Team size must be greater than or equal to 2",
          path: ["teamSize"],
        });
      }
    }
  });

export default function ManageContestForm() {
  const form = useForm({
    resolver: zodResolver(CreateContestSchema),
    defaultValues: {
      name: "",
      startTime: "",
      endTime: "",
      registrationDeadline: "",
      participantType: 1,
      landingPageFileName: "",
      teamSize: 1,
      landingPageContent: "",
    },
  });

  const { id } = useParams();
  const contestId = Array.isArray(id) ? id[0] : id;
  const { data, isLoading, refetch } = useGetContestByIdQuery(contestId);
  const [activeTab, setActiveTab] = useState("contest");
  const [updateContest, { isLoading: isUpdating }] =
    useCreateOrUpdateContestMutation();
  const [uploadFile] = useUploadFileMutation();

  useEffect(() => {
    if (data?.result) {
      form.reset({
        name: data.result.name,
        startTime: new Date(data.result.startTime).toISOString().slice(0, 16),
        endTime: new Date(data.result.endTime).toISOString().slice(0, 16),
        registrationDeadline: new Date(data.result.registrationDeadline)
          .toISOString()
          .slice(0, 16),
        participantType: data.result.participantType === "Team" ? 0 : 1,
        teamSize:
          data.result.participantType === "Team"
            ? (data.result.teamSize ?? 2)
            : undefined,
        landingPageFileName: data.result.landingPageFileName || "",
      });

      form.setValue(
        "landingPageFileName",
        data.result.landingPageFileName || "",
      );
    }
  }, [data, form]);

  const problems = data?.result?.problems || [];

  const handleUpdateContest = async () => {
    try {
      let landingPageFileName =
        form.getValues("landingPageFileName") || `${contestId}.md`;
      form.setValue("landingPageFileName", landingPageFileName);
      const markdownContent = String(
        form.getValues("landingPageContent") ?? "",
      );

      const markdownFile = new File([markdownContent], landingPageFileName, {
        type: "text/markdown",
      });

      const formData = new FormData();
      formData.append("file", markdownFile);
      formData.append("bucketType", BUCKET_TYPE.CONTESTS);
      formData.append("fileName", landingPageFileName);

      try {
        await uploadFile(formData).unwrap();
      } catch (error) {
        console.error("File upload failed:", error);
        toast.error("Upload failed. Please try again.");
        return;
      }

      const requestData = {
        ...form.getValues(),
        landingPageFileName,
        id: contestId,
      };

      await updateContest(requestData).unwrap();

      toast.success("Contest updated successfully!");
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to update contest.");
    }
  };

  useEffect(() => {
    if (data?.result) {
      form.setValue(
        "landingPageFileName",
        data.result.landingPageFileName || "",
      );
    }
  }, [data]);

  const handleImportSuccess = () => {
    refetch();
    setActiveTab("listProblems");
  };

  return (
    <form onSubmit={form.handleSubmit(handleUpdateContest)} className="p-4">
      <FormProvider {...form}>
        {isLoading ? (
          <p>Loading contest data...</p>
        ) : (
          <>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4 grid w-full grid-cols-4">
                <TabsTrigger value="contest">Contest Information</TabsTrigger>
                <TabsTrigger value="landingPage">Landing Page</TabsTrigger>
                <TabsTrigger value="listProblems">
                  List Problems in Contest
                </TabsTrigger>
                <TabsTrigger value="notifications">Notifications</TabsTrigger>
              </TabsList>

              <TabsContent value="contest">
                <ContestInfo contestStatus={data.result.status} />
              </TabsContent>

              <TabsContent value="landingPage">
                <LandingPageEditor />
              </TabsContent>

              <TabsContent value="listProblems">
                <ListProblemsInContestPage
                  problems={problems}
                  contestId={contestId}
                  contestStatus={data.result.status}
                  refetchProblems={handleImportSuccess} // 🔥 Truyền hàm update xuống component con
                />
              </TabsContent>

              <TabsContent value="notifications">
                <ContestNotificationTab
                  contestName={data?.result ? data.result.name : ""}
                  contestId={contestId}
                />
              </TabsContent>
            </Tabs>

            {activeTab !== "notifications" && (
              <Button type="submit" className="mt-4" disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save Contest"}
              </Button>
            )}
          </>
        )}
      </FormProvider>
    </form>
  );
}
