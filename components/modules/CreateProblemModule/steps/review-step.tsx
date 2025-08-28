"use client";

import { Badge } from "@/components/core/common/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/core/common/card";
import { getParsedCode } from "@/components/core/common/problem/dslParse";
import { Separator } from "@/components/core/common/separator";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { useGetCategoryQuery } from "@/store/queries/category";
import { supportCodeLanguage } from "@/types/code-language-supporting";
import {
  Code,
  Database,
  FileCode,
  Globe,
  Lock,
  Server,
  Tag,
} from "lucide-react";
import { marked } from "marked";
import {
  AwaitedReactNode,
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
} from "react";
import type { UseFormReturn } from "react-hook-form";

interface ReviewStepProps {
  form: UseFormReturn<any>;
}

export default function ReviewStep({ form }: ReviewStepProps) {
  const values = form.getValues();
  const {
    title,
    difficulty,
    category,
    isPublic,
    type,
    prompt,
    codeTemplate,
    databaseType,
  } = values;

  interface Category {
    id: string;
    name: string;
  }

  const { data, error, isLoading } = useGetCategoryQuery(undefined);

  const categories: Category[] = data?.result ?? [];

  // Get category titles
  const getCategoryTitles = () => {
    return category.map((id: string) => {
      const foundCategory = categories.find((cat) => cat.id === id);
      return foundCategory ? foundCategory.name : id;
    });
  };

  // Get difficulty badge color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "Hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  // Generate template code preview based on DSL
  const generateTemplatePreview = (dsl: string, languageId: string) => {
    if (!dsl) return "// No template code provided";

    const language =
      supportCodeLanguage.find((lang) => lang.id === languageId)?.name || "";

    return getParsedCode(dsl, language);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="bg-slate-50 pb-3 dark:bg-black">
            <CardTitle className="text-lg">Problem Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold">{title}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className={getDifficultyColor(difficulty)}
                  >
                    {difficulty}
                  </Badge>
                  {type === "PROGRAMMING_LANGUAGE" ? (
                    <Badge
                      variant="outline"
                      className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
                    >
                      <Code className="mr-1 h-3 w-3" />
                      Programming
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
                    >
                      <Database className="mr-1 h-3 w-3" />
                      SQL
                    </Badge>
                  )}
                  {isPublic ? (
                    <Badge
                      variant="outline"
                      className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                    >
                      <Globe className="mr-1 h-3 w-3" />
                      Public
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300"
                    >
                      <Lock className="mr-1 h-3 w-3" />
                      Private
                    </Badge>
                  )}
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                  Categories
                </h4>
                <div className="flex flex-wrap gap-2">
                  {getCategoryTitles().map(
                    (
                      category:
                        | string
                        | number
                        | bigint
                        | boolean
                        | ReactElement<any, string | JSXElementConstructor<any>>
                        | Iterable<ReactNode>
                        | ReactPortal
                        | Promise<AwaitedReactNode>
                        | null
                        | undefined,
                      index: Key | null | undefined,
                    ) => (
                      <Badge key={index} variant="secondary">
                        <Tag className="mr-1 h-3 w-3" />
                        {category}
                      </Badge>
                    ),
                  )}
                </div>
              </div>

              <Separator />

              {type === "PROGRAMMING_LANGUAGE" ? (
                <>
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                      Supported Languages
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="font-mono">
                        <FileCode className="mr-1 h-3 w-3" />
                        All supported languages
                      </Badge>
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                    Database Settings
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Server className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        Database Type: {databaseType}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Database className="mr-2 h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        Initial Schema:{" "}
                        {values.initialData ? "Provided" : "Not provided"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="">
          <CardHeader className="bg-slate-50 pb-3 dark:bg-black">
            <CardTitle className="text-lg">Problem Statement</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px] overflow-y-scroll pt-4">
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <div dangerouslySetInnerHTML={{ __html: marked.parse(prompt) }} />
            </div>
          </CardContent>
        </Card>
      </div>

      {type === "PROGRAMMING_LANGUAGE" && codeTemplate && (
        <Card className="overflow-hidden">
          <CardHeader className="bg-slate-50 pb-3 dark:bg-black">
            <CardTitle className="text-lg">Template Code</CardTitle>
            <CardDescription>
              Preview of the template code that will be provided to users
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <Tabs defaultValue="dsl">
              <TabsList className="mb-4">
                <TabsTrigger value="dsl">DSL</TabsTrigger>
                <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                <TabsTrigger value="python">Python</TabsTrigger>
                <TabsTrigger value="java">Java</TabsTrigger>
                <TabsTrigger value="cpp">C++</TabsTrigger>
                <TabsTrigger value="csharp">C#</TabsTrigger>
                <TabsTrigger value="c">C</TabsTrigger>
              </TabsList>

              <TabsContent value="dsl">
                <Card className="border">
                  <CardContent className="p-4">
                    <pre className="whitespace-pre-wrap font-mono text-sm">
                      {codeTemplate}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>

              {supportCodeLanguage.map((lang) => (
                <TabsContent key={lang.id} value={lang.name}>
                  <Card className="border">
                    <CardContent className="p-4">
                      <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-sm">
                        {generateTemplatePreview(codeTemplate, lang.id)}
                      </pre>
                    </CardContent>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
