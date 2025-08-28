"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/core/common/button";
import { Card, CardContent } from "@/components/core/common/card";
import { Form } from "@/components/core/common/form";
import {
  Step,
  StepDescription,
  StepIndicator,
  StepLabel,
  Stepper,
  StepSeparator,
  StepStatus,
  StepTitle,
} from "@/components/core/common/stepper";
import { ArrowRight, Check, Code, FileText, Save } from "lucide-react";

import Back from "@/components/core/common/back";
import { useUpdateProblemMutation } from "@/store/queries/problem";
import { supportCodeLanguage } from "@/types/code-language-supporting";
import BasicInfoStep from "./steps/basic-info-step";
import ProblemStatementStep from "./steps/problem-statement-step";
import ReviewStep from "./steps/review-step";

// Define the base schema for common fields
const baseFormSchema = z.object({
  title: z
    .string()
    .min(2, { message: "Title must be at least 2 characters." })
    .max(100, { message: "Title must not be longer than 100 characters." }),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  category: z.array(z.string()).default([]),
  isPublic: z.boolean().default(false),
  prompt: z.string().min(8, { message: "You must enter a problem statement." }),
  type: z.enum(["PROGRAMMING_LANGUAGE ", "SQL"]),
});

// Programming specific schema
const programmingFormSchema = baseFormSchema.extend({
  type: z.literal("PROGRAMMING_LANGUAGE"),
  codeTemplate: z.string().optional(),
  supportedLanguages: z.array(z.string()).optional(),
});

// SQL specific schema
const sqlFormSchema = baseFormSchema.extend({
  problemType: z.literal("SQL"),
  databaseType: z.string().optional(),
  initialData: z.string().optional(),
});

// Combined schema using discriminated union
const formSchema = z.discriminatedUnion("type", [
  programmingFormSchema,
  sqlFormSchema,
]);

type FormValues = z.infer<typeof formSchema>;

const defaultValues: Partial<FormValues> = {
  title: "",
  difficulty: "Medium",
  category: [],
  isPublic: false,
  prompt: "",
  type: "PROGRAMMING_LANGUAGE",
  supportedLanguages: supportCodeLanguage.map((lang) => lang.id),
  codeTemplate: "",
};

export default function CreateProblemStepper() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [createOrUpdateProblem, { isLoading }] = useUpdateProblemMutation();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [validateCategory, setValidateCategory] = useState<boolean>(true);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    mode: "onChange",
  });

  const type = form.watch("type");

  // Define steps based on problem type
  const steps = [
    {
      title: "Basic Info",
      description: "Problem details",
      icon: <Code className="h-5 w-5" />,
    },
    {
      title: "Problem Statement",
      description: "Description & examples",
      icon: <FileText className="h-5 w-5" />,
    },
    {
      title: "Review",
      description: "Finalize problem",
      icon: <Check className="h-5 w-5" />,
    },
  ];

  const isLastStep = activeStep === steps.length - 1;

  const handleNext = async () => {
    const fieldsToValidate = getFieldsToValidateForStep(activeStep);

    const isValid = await form.trigger(fieldsToValidate as any);
    if (selectedCategories.length === 0) {
      setValidateCategory(false);
      return;
    }
    if (!isValid) return;

    if (isLastStep) {
      await handleSubmit();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  const getFieldsToValidateForStep = (step: number): string[] => {
    switch (step) {
      case 0:
        return ["title", "difficulty", "category", "isPublic", "type"];
      case 1:
        return ["prompt"];
      default:
        return [];
    }
  };

  const handleSubmit = async () => {
    try {
      const values = form.getValues();

      const problemTypeMapping: Record<string, string> = {
        PROGRAMMING_LANGUAGE: "programming",
        SQL: "sql",
      };

      const mappedProblemType = problemTypeMapping[values.type];

      const payload = {
        name: values.title,
        difficultyLevel: values.difficulty,
        prompt: values.prompt,
        categoryIds: selectedCategories,
        type: values.type,
        isPublic: values.isPublic,
        ...(values.type === "PROGRAMMING_LANGUAGE"
          ? {
              supportedLanguages: values.supportedLanguages,
              codeTemplate: values.codeTemplate,
            }
          : {
              databaseType: values.databaseType || "MSSQL",
              initialData: values.initialData || "",
            }),
      };

      const response = await createOrUpdateProblem(payload).unwrap();
      toast.success("Problem created successfully!");
      const id = response.result;
      router.replace(
        `/administration/problems/edit/${mappedProblemType}/${id}`,
      );
    } catch (error) {
      console.error("Error creating problem:", error);
      const errMessage =
        (error as { data?: { message?: string } })?.data?.message ||
        "Unknown error";
      toast.error(`Failed to create problem: ${errMessage}`);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <BasicInfoStep
            form={form}
            selectedCategories={selectedCategories}
            setSelectedCategories={setSelectedCategories}
            validateCategory={validateCategory}
          />
        );
      case 1:
        return <ProblemStatementStep form={form} />;
      case 2:
        form.setValue("category", selectedCategories);
        return <ReviewStep form={form} />;
      default:
        return null;
    }
  };

  return (
    <Form {...form}>
      <div className="space-y-6">
        <Card className="border-0 shadow-md">
          <CardContent className="pb-2 pt-6">
            <Stepper activeStep={activeStep} orientation="horizontal">
              {steps.map((step, index) => (
                <Step
                  key={index}
                  onClick={() => index <= activeStep && setActiveStep(index)}
                >
                  <StepIndicator>
                    <StepStatus
                      complete={<Check className="h-5 w-5" />}
                      incomplete={step.icon}
                      active={step.icon}
                    />
                  </StepIndicator>
                  <StepLabel>
                    <StepTitle>{step.title}</StepTitle>
                    <StepDescription>{step.description}</StepDescription>
                  </StepLabel>
                  <StepSeparator />
                </Step>
              ))}
            </Stepper>
            <div className="mt-4">{renderStepContent()}</div>
            <div className="flex justify-between pb-2 pt-8">
              <Back text={activeStep === 0 ? "Cancel" : "Back"} />
              <Button
                onClick={handleNext}
                disabled={isLoading}
                className="px-8"
              >
                {isLastStep ? (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {isLoading ? "Creating..." : "Create Problem"}
                  </>
                ) : (
                  <>
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Form>
  );
}
