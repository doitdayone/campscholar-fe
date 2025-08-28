"use client";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/core/common/form";
import { Button } from "@/components/core/common/button";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useCreateOrUpdateContestMutation } from "@/store/queries/contest";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/core/common/dialog";

const CreateContestSchema = z
  .object({
    name: z.string().min(1, "Contest name is required"),

    startTime: z.string().refine((value) => {
      const startTime = new Date(value);
      const minStartTime = new Date();
      minStartTime.setDate(minStartTime.getDate() + 2);
      return startTime >= minStartTime;
    }, "Start time must be at least 2 days from now"),

    registrationDeadline: z
      .string()
      .min(1, "Registration deadline is required"),
    endTime: z.string().min(1, "End time is required"),

    participantType: z.number().min(0).max(1),

    teamSize: z
      .number()
      .min(1, "Team size must be at least 1")
      .max(5, "Team size cannot exceed 5")
      .optional(),
  })
  .superRefine((data, ctx) => {
    const startDate = new Date(data.startTime);
    const endDate = new Date(data.endTime);
    const regDate = new Date(data.registrationDeadline);

    const minRegDeadline = new Date(startDate);
    minRegDeadline.setDate(minRegDeadline.getDate() - 1);

    if (regDate.getTime() > minRegDeadline.getTime()) {
      ctx.addIssue({
        code: "custom",
        message:
          "Registration deadline must be at least 1 day before the start time.",
        path: ["registrationDeadline"],
      });
    }

    if (endDate <= startDate) {
      ctx.addIssue({
        code: "custom",
        message: "End time must be after start time",
        path: ["endTime"],
      });
    }

    if (
      data.participantType === 0 &&
      (data.teamSize === undefined || data.teamSize < 2 || data.teamSize > 5)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Team size must be between 2 and 5",
        path: ["teamSize"],
      });
    }
  });

export default function CreateContestForm() {
  const router = useRouter();
  const [createContest, { isLoading }] = useCreateOrUpdateContestMutation();
  const [showPopup, setShowPopup] = useState(false);
  const [contestId, setContestId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof CreateContestSchema>>({
    resolver: zodResolver(CreateContestSchema),
    defaultValues: {
      name: "",
      startTime: "",
      endTime: "",
      registrationDeadline: "",
      participantType: 1,
      teamSize: 1,
    },
  });

  const submitForm = async (data: z.infer<typeof CreateContestSchema>) => {
    const convertToUTC = (dateString: string) => {
      if (!dateString) return null;
      return new Date(dateString).toISOString();
    };

    const requestData = {
      ...data,
      startTime: convertToUTC(data.startTime),
      endTime: convertToUTC(data.endTime),
      registrationDeadline: convertToUTC(data.registrationDeadline),
    };

    try {
      console.log("Submitting data:", requestData);
      const response = await createContest(requestData).unwrap();
      
      toast.success("Contest created successfully!");
      setContestId(response.result);
      setShowPopup(true);
    } catch (error) {
      console.error("Error creating contest:", error);
      toast.error("Failed to create contest. Try again!");
    }
  };
  return (
    <div>
      <Dialog open={showPopup} onOpenChange={setShowPopup}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contest Created Successfully!</DialogTitle>
          </DialogHeader>
          <p>
            Do you want to create a landing page for this contest or return to
            the contest list?
          </p>
          <DialogFooter className="flex w-full justify-between">
            <Button onClick={() => router.push("/administration/contests")}>
              Return to List
            </Button>
            <Button
              onClick={() =>
                router.push(
                  `/administration/contests/${contestId}/landingpage-contest`,
                )
              }
            >
              Create Landing Page
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(submitForm)}
          className="grid min-h-full gap-6 p-2 md:grid-cols-2"
        >
          {/* Contest Name */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Contest Name <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Start Time */}
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Start Time <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Registration Deadline */}
          <FormField
            control={form.control}
            name="registrationDeadline"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Registration Deadline <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* End Time */}
          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <Label>
                  End Time <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Participant Type */}
          <FormField
            control={form.control}
            name="participantType"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Participant Type <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Select
                    value={String(field.value)}
                    onValueChange={(value) => field.onChange(Number(value))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select participant type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Individual</SelectItem>
                      <SelectItem value="0">Team</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Team Size (Only visible when participantType is Team) */}
          {form.watch("participantType") === 0 && (
            <FormField
              control={form.control}
              name="teamSize"
              render={({ field }) => (
                <FormItem>
                  <Label>
                    Team Size <span className="text-red-500">*</span>
                  </Label>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      min={2}
                      max={5}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {/* Submit Button */}
          <div className="mt-6 flex md:col-span-2">
            <Button
              type="submit"
              className="w-full md:w-auto"
              disabled={isLoading}
            >
              {isLoading ? "Creating..." : "Create Contest"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
