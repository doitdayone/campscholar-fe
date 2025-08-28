"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/core/common/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/core/common/form";
import { Switch } from "@/components/core/common/switch";
import { Textarea } from "@/components/core/common/textarea";
import { useCreateOrUpdateTestCaseMutation } from "@/store/queries/testcase";

const testCaseFormSchema = z.object({
  inputData: z.string().min(1, {
    message: "Input is required.",
  }),
  expectedOutput: z.string().min(1, {
    message: "Expected output is required.",
  }),
  isPublic: z.boolean(),
  id: z.string().optional(),
});

type TestCaseFormValues = z.infer<typeof testCaseFormSchema>;

export function CreateProblemTestCaseForm({
  onSave,
  onCancel,
  initialValues,
}: {
  onSave: (testCase: TestCaseFormValues) => void;
  onCancel?: () => void;
  initialValues?: TestCaseFormValues;
}) {
  const { id } = useParams();
  const problemId = Array.isArray(id) ? id[0] : id;

  const form = useForm<TestCaseFormValues>({
    resolver: zodResolver(testCaseFormSchema),
    defaultValues: initialValues || {
      inputData: "",
      expectedOutput: "",
      isPublic: true,
    },
  });

  const { control, handleSubmit, getValues, reset } = form;
  const [createOrUpdateTestCase, { isLoading }] =
    useCreateOrUpdateTestCaseMutation();

  useEffect(() => {
    if (initialValues) {
      reset({
        ...initialValues,
        inputData: Array.isArray(initialValues.inputData)
          ? initialValues.inputData.join("\n")
          : initialValues.inputData,
      });
    }
  }, [initialValues, reset]);

  const onSubmitTestCase = async () => {
    const values = getValues();
    const inputValues = values.inputData
      .split("\n")
      .map((input) => input.trim())
      .filter((input) => input !== "");

    if (inputValues.length === 0 || !values.expectedOutput.trim()) {
      toast.error("Please fill in all required fields.");
      return;
    }

    try {
      const response = await createOrUpdateTestCase({
        id: initialValues?.id,
        problemId,
        inputData: inputValues.join("\n"),
        expectedOutput: values.expectedOutput,
        isPublic: values.isPublic,
      }).unwrap();

      toast.success(
        initialValues
          ? "Test case updated successfully."
          : "Test case added successfully.",
      );

      reset();

      if (onSave) {
        onSave({
          id: response?.result?.id || initialValues?.id,
          inputData: values.inputData,
          expectedOutput: values.expectedOutput,
          isPublic: values.isPublic,
        });
      }
    } catch (error) {
      toast.error("Failed to submit test case.");
    }
  };

  return (
    <Form {...form}>
      <div className="space-y-4">
        <FormField
          control={control}
          name="inputData"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Input Data (each line is one input)</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Enter test case input data, each line is a separate input"
                  className="min-h-[120px] font-mono"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="expectedOutput"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Expected Output</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Enter the expected output"
                  className="min-h-[120px] font-mono"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="isPublic"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center space-x-2">
                <Switch
                  id="public-toggle"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <FormLabel htmlFor="public-toggle" className="cursor-pointer">
                  Make this test case public to students
                </FormLabel>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              reset();
              if (onCancel) {
                onCancel();
              }
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={isLoading}
            type="submit"
            onClick={handleSubmit(onSubmitTestCase)}
          >
            {initialValues ? "Update Test Case" : "Add Test Case"}
          </Button>
        </div>
      </div>
    </Form>
  );
}
