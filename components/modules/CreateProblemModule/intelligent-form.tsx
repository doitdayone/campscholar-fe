"use client";
import Back from "@/components/core/common/back";
import { Button } from "@/components/core/common/button";
import { Card, CardContent } from "@/components/core/common/card";
import { Input } from "@/components/core/common/input";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/core/common/tabs";
import { Textarea } from "@/components/core/common/textarea";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import {
  ArrowRight,
  ArrowUpDown,
  Code,
  Copy,
  Eye,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { marked } from "marked";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AIPromptDialog } from "./ai-prompt-dialog";
import { generateAIPrompt } from "./ai-prompt-service";

interface Example {
  id: string;
  input: string;
  output: string;
  explanation: string;
}

interface Constraint {
  id: string;
  value: string;
}

interface Note {
  id: string;
  value: string;
}

interface FollowUp {
  id: string;
  value: string;
}

interface IntelligentFormProps {
  onGenerateMarkdown: (markdown: string) => void;
  currentMarkdown: string;
}

export default function IntelligentFormV2({
  onGenerateMarkdown,
  currentMarkdown,
}: IntelligentFormProps) {
  const [formData, setFormData] = useState({
    description: "",
    inputFormat: "",
    inputExample: "",
    outputFormat: "",
    outputExample: "",
    examples: [] as Example[],
    constraints: [] as Constraint[],
    functionSignature: "",
    notes: [] as Note[],
  });

  const [activeTab, setActiveTab] = useState("form");
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMarkdown, setPreviewMarkdown] = useState(currentMarkdown);
  const [parseMarkdown, setParseMarkdown] = useState("");
  const [isAIDialogOpen, setIsAIDialogOpen] = useState(false);

  // Helper functions for managing arrays
  const addExample = () => {
    const newExample = {
      id: `example-${Date.now()}`,
      input: "",
      output: "",
      explanation: "",
    };
    setFormData((prev) => ({
      ...prev,
      examples: [...prev.examples, newExample],
    }));
  };

  const removeExample = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      examples: prev.examples.filter((ex) => ex.id !== id),
    }));
  };

  const updateExample = (id: string, field: keyof Example, value: string) => {
    setFormData((prev) => ({
      ...prev,
      examples: prev.examples.map((ex) =>
        ex.id === id ? { ...ex, [field]: value } : ex,
      ),
    }));
  };

  const addConstraint = () => {
    const newConstraint = {
      id: `constraint-${Date.now()}`,
      value: "",
    };
    setFormData((prev) => ({
      ...prev,
      constraints: [...prev.constraints, newConstraint],
    }));
  };

  const removeConstraint = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      constraints: prev.constraints.filter((c) => c.id !== id),
    }));
  };

  const updateConstraint = (id: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      constraints: prev.constraints.map((c) =>
        c.id === id ? { ...c, value } : c,
      ),
    }));
  };

  const addNote = () => {
    const newNote = {
      id: `note-${Date.now()}`,
      value: "",
    };
    setFormData((prev) => ({
      ...prev,
      notes: [...prev.notes, newNote],
    }));
  };

  const removeNote = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const updateNote = (id: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, value } : n)),
    }));
  };

  const onDragEnd = (
    result: any,
    listKey: "examples" | "constraints" | "notes",
  ) => {
    if (!result.destination) return;

    const items = Array.isArray(formData[listKey])
      ? [...formData[listKey]]
      : [];

    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setFormData((prev) => ({
      ...prev,
      [listKey]: items as Example[] | Constraint[] | Note[],
    }));
  };

  const generateMarkdown = () => {
    const markdown = `### **Description:**
${formData.description || "{Detailed description of the problem. Explain the scenario, requirements, and objective clearly.}"}

---

### **Input:**
- ${formData.inputFormat || "{Description of input format, including constraints.}"}
- Example:
\`\`\`
${formData.inputExample || "{Example Input}"}
\`\`\`

### **Output:**
- ${formData.outputFormat || "{Description of output format.}"}
- Example:
\`\`\`
${formData.outputExample || "{Example Output}"}
\`\`\`

---

### **Examples:**

${formData.examples
  .map(
    (ex, index) => `Example ${index + 1}:
\`\`\`
Input: ${ex.input || "{Example Input}"}
Output: ${ex.output || "{Example Output}"}
Explanation: ${ex.explanation || "{Explanation}"}
\`\`\`
`,
  )
  .join("\n")}

---

### **Constraints:**
${formData.constraints.map((c) => `- ${c.value || "{Constraint}"}`).join("\n")}

---

### **Function Signature:**
\`\`\`cpp
${formData.functionSignature || "{ReturnType} {FunctionName}({Parameter List});"}
\`\`\`

---

### **Notes:**
${formData.notes.map((n) => `- ${n.value || "{Note}"}`).join("\n")}

---
`;

    setPreviewMarkdown(markdown);
    setActiveTab("preview");
    toast.success("Markdown generated successfully!");
  };

  const parseAIResponse = (response: string) => {
    try {
      // Tách các khối (sections) bằng chuỗi ---
      const sections = response.split("---").map((sec) => sec.trim());

      // 1) DESCRIPTION
      const description =
        sections[0].match(
          /### \*\*Description:\*\*\n([\s\S]*?)(?=\n|$)/,
        )?.[1] || "";

      // 2) INPUT & OUTPUT (cùng nằm trong sections[1])
      // Ở đây ta cho phép nhiều dòng xuất hiện trước `- Example:`
      // => dùng nhóm đầu ([\s\S]*?) để "gom" tất cả nội dung cho Input/Output
      const inputRegex =
        /### \*\*Input:\*\*\n([\s\S]*?)- Example:\n```\n([\s\S]*?)```/s;
      const outputRegex =
        /### \*\*Output:\*\*\n([\s\S]*?)- Example:\n```\n([\s\S]*?)```/s;

      const inputMatch = sections[1].match(inputRegex);
      const outputMatch = sections[1].match(outputRegex);

      // Lấy phần mô tả inputFormat (nhiều dòng) và ví dụ inputExample
      const inputFormat = inputMatch?.[1]?.trim() || "";
      const inputExample = inputMatch?.[2]?.trim() || "";

      // Tương tự với Output
      const outputFormat = outputMatch?.[1]?.trim() || "";
      const outputExample = outputMatch?.[2]?.trim() || "";

      // 3) EXAMPLES (sections[2])
      const examplesSection = sections[2] || "";
      // Vẫn giữ regex cũ để bắt nhiều Example
      const exampleMatches = examplesSection.matchAll(
        /Example \d+:\n```\nInput: (.*?)\nOutput: (.*?)\nExplanation: (.*?)\n```/gs,
      );
      const examples = Array.from(exampleMatches).map((match) => ({
        id: `example-${Date.now()}-${Math.random()}`,
        input: match[1],
        output: match[2],
        explanation: match[3],
      }));

      // 4) CONSTRAINTS (sections[3])
      const constraintsSection = sections[3] || "";
      const constraints =
        constraintsSection.match(/- (.*)/g)?.map((c) => ({
          id: `constraint-${Date.now()}-${Math.random()}`,
          value: c.replace("- ", ""),
        })) || [];

      // 5) FUNCTION SIGNATURE (sections[4])
      const functionSignatureSection = sections[4] || "";
      // Tuỳ cấu trúc thực tế (ví dụ cũ: ```cpp\n...\n```)
      // ở đây chỉ lấy mọi thứ trong cặp ```cpp ... ```
      const functionSignature =
        functionSignatureSection.match(/```cpp\n([\s\S]*?)\n```/s)?.[1] || "";

      // 6) NOTES (sections[5])
      const notesSection = sections[5] || "";
      const notes =
        notesSection.match(/- (.*)/g)?.map((n) => ({
          id: `note-${Date.now()}-${Math.random()}`,
          value: n.replace("- ", ""),
        })) || [];

      // 7) FOLLOW-UPS (sections[6]) — có thể không tồn tại
      const followUpsSection = sections[6] || "";
      const followUps =
        followUpsSection.match(/- (.*)/g)?.map((f) => ({
          id: `followup-${Date.now()}-${Math.random()}`,
          value: f.replace("- ", ""),
        })) || [];

      // Cuối cùng, đưa tất cả vào state hoặc trả về
      setFormData({
        description,
        inputFormat,
        inputExample,
        outputFormat,
        outputExample,
        examples,
        constraints,
        functionSignature,
        notes,
      });
    } catch (error) {
      console.error("Error parsing AI response:", error);
      toast.error("Failed to parse AI response");
    }
  };

  const generateWithAI = async (prom: string) => {
    setIsGenerating(true);
    var aiResponse = await generateAIPrompt(prom);
    try {
      parseAIResponse(aiResponse);

      setPreviewMarkdown(aiResponse);
      setActiveTab("preview");
      toast.success("AI content generated successfully!");
    } catch (error) {
      console.error("Error generating with AI:", error);
      toast.error("Failed to generate content");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(previewMarkdown);
      toast.success("Copied to clipboard!");
    } catch (err) {
      toast.error("Failed to copy to clipboard");
    }
  };

  useEffect(() => {
    const parseMarkdown = async () => {
      const dirtyHtml = await marked.parse(previewMarkdown);
      setParseMarkdown(dirtyHtml);
    };

    parseMarkdown();
  }, [previewMarkdown]);

  return (
    <div className="space-y-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-medium">Intelligent Problem Form</h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsAIDialogOpen(true)}
            className="flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Generate with AI
          </Button>
        </div>
      </div>

      <AIPromptDialog
        open={isAIDialogOpen}
        onOpenChange={setIsAIDialogOpen}
        onGenerate={generateWithAI}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4 grid w-full grid-cols-2">
          <TabsTrigger value="form" className="flex items-center gap-2">
            Form
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Preview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <h4 className="mb-2 text-sm font-medium">Description</h4>
                  <Textarea
                    placeholder="Detailed description of the problem. Explain the scenario, requirements, and objective clearly."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <h4 className="mb-2 text-sm font-medium">Input Format</h4>
                    <Textarea
                      placeholder="Description of input format, including constraints."
                      value={formData.inputFormat}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          inputFormat: e.target.value,
                        }))
                      }
                      rows={3}
                    />
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-medium">Input Example</h4>
                    <Textarea
                      placeholder="Example Input"
                      value={formData.inputExample}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          inputExample: e.target.value,
                        }))
                      }
                      rows={3}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <h4 className="mb-2 text-sm font-medium">Output Format</h4>
                    <Textarea
                      placeholder="Description of output format."
                      value={formData.outputFormat}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          outputFormat: e.target.value,
                        }))
                      }
                      rows={3}
                    />
                  </div>
                  <div>
                    <h4 className="mb-2 text-sm font-medium">Output Example</h4>
                    <Textarea
                      placeholder="Example Output"
                      value={formData.outputExample}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          outputExample: e.target.value,
                        }))
                      }
                      rows={3}
                      className="font-mono"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-medium">Examples</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addExample}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Example
                </Button>
              </div>

              <DragDropContext
                onDragEnd={(result) => onDragEnd(result, "examples")}
              >
                <Droppable droppableId="examples">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-4"
                    >
                      {formData.examples.map((example, index) => (
                        <Draggable
                          key={example.id}
                          draggableId={example.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="rounded-lg border bg-card p-4"
                            >
                              <div className="mb-2 flex items-center justify-between">
                                <div
                                  {...provided.dragHandleProps}
                                  className="flex items-center gap-2 text-sm font-medium"
                                >
                                  <ArrowUpDown className="h-4 w-4" />
                                  Example {index + 1}
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeExample(example.id)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="space-y-2">
                                <Textarea
                                  placeholder="Input"
                                  value={example.input}
                                  onChange={(e) =>
                                    updateExample(
                                      example.id,
                                      "input",
                                      e.target.value,
                                    )
                                  }
                                  className="font-mono"
                                />
                                <Textarea
                                  placeholder="Output"
                                  value={example.output}
                                  onChange={(e) =>
                                    updateExample(
                                      example.id,
                                      "output",
                                      e.target.value,
                                    )
                                  }
                                  className="font-mono"
                                />
                                <Textarea
                                  placeholder="Explanation"
                                  value={example.explanation}
                                  onChange={(e) =>
                                    updateExample(
                                      example.id,
                                      "explanation",
                                      e.target.value,
                                    )
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-medium">Constraints</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addConstraint}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Constraint
                </Button>
              </div>

              <DragDropContext
                onDragEnd={(result) => onDragEnd(result, "constraints")}
              >
                <Droppable droppableId="constraints">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-2"
                    >
                      {formData.constraints.map((constraint, index) => (
                        <Draggable
                          key={constraint.id}
                          draggableId={constraint.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="flex items-center gap-2"
                            >
                              <div
                                {...provided.dragHandleProps}
                                className="cursor-move"
                              >
                                <ArrowUpDown className="h-4 w-4" />
                              </div>
                              <Input
                                value={constraint.value}
                                onChange={(e) =>
                                  updateConstraint(
                                    constraint.id,
                                    e.target.value,
                                  )
                                }
                                placeholder="Enter constraint"
                                className="flex-1"
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeConstraint(constraint.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <h4 className="mb-2 text-sm font-medium">Function Signature</h4>
              <Textarea
                placeholder="ReturnType FunctionName(Parameter List);"
                value={formData.functionSignature}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    functionSignature: e.target.value,
                  }))
                }
                className="font-mono"
                rows={2}
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-medium">Notes</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addNote}
                  className="flex items-center gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Add Note
                </Button>
              </div>

              <DragDropContext
                onDragEnd={(result) => onDragEnd(result, "notes")}
              >
                <Droppable droppableId="notes">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-2"
                    >
                      {formData.notes.map((note, index) => (
                        <Draggable
                          key={note.id}
                          draggableId={note.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="flex items-center gap-2"
                            >
                              <div
                                {...provided.dragHandleProps}
                                className="cursor-move"
                              >
                                <ArrowUpDown className="h-4 w-4" />
                              </div>
                              <Input
                                value={note.value}
                                onChange={(e) =>
                                  updateNote(note.id, e.target.value)
                                }
                                placeholder="Enter note"
                                className="flex-1"
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeNote(note.id)}
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2">
            <Button
              onClick={generateMarkdown}
              disabled={isGenerating}
              className="flex items-center gap-2"
            >
              {isGenerating ? "Generating..." : "Generate Markdown"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-sm font-medium">Preview</h4>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyToClipboard}
                    className="flex items-center gap-2"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </Button>
                  <Back
                    onClick={() => setActiveTab("form")}
                    text=" Back to Form"
                  />
                </div>
              </div>

              <div className="prose max-h-[600px] max-w-none overflow-auto rounded-md border bg-gray-50 p-6 dark:prose-invert dark:bg-gray-900">
                <div dangerouslySetInnerHTML={{ __html: parseMarkdown }} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button
              onClick={() => onGenerateMarkdown(previewMarkdown)}
              className="flex items-center gap-2"
            >
              Apply to Editor
              <Code className="h-4 w-4" />
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
