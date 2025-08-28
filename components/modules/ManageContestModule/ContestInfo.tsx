import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/core/common/form";
import { Input } from "@/components/core/common/input";
import { Label } from "@/components/core/common/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/core/common/select";
import { useEffect } from "react";
import { FormProvider, useFormContext } from "react-hook-form";

export default function ContestInfo({
  contestStatus,
}: {
  contestStatus: string;
}) {
  const form = useFormContext();

  useEffect(() => {
    const participantType = form.watch("participantType");
    if (participantType === 1) {
      form.setValue("teamSize", 1);
    }
  }, [form.watch("participantType")]);

  return (
    <FormProvider {...form}>
      <Form {...form}>
        <form className="grid gap-6 p-2 md:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Contest Name <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input disabled={contestStatus !== "ComingSoon"} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="startTime"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Start Time <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input
                    disabled={contestStatus !== "ComingSoon"}
                    type="datetime-local"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="registrationDeadline"
            render={({ field }) => (
              <FormItem>
                <Label>
                  Registration Deadline <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input
                    disabled={contestStatus !== "ComingSoon"}
                    type="datetime-local"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endTime"
            render={({ field }) => (
              <FormItem>
                <Label>
                  End Time <span className="text-red-500">*</span>
                </Label>
                <FormControl>
                  <Input
                    disabled={contestStatus !== "ComingSoon"}
                    type="datetime-local"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
                    disabled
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
                    disabled
                    type="number"
                    min={2}
                    max={5}
                    {...field}
                    value={field.value || ""}
                    onChange={(e) => {
                      const val = e.target.valueAsNumber;
                      field.onChange(isNaN(val) ? undefined : val);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </FormProvider>
  );
}
