/************************************************************
 * 1) Gửi prompt đến GPT (generateAIPrompt)
 ************************************************************/

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  top_p?: number;
}

/**
 * Hàm gửi prompt đến GPT, nhận về chuỗi trả lời.
 */
export async function generateAIPrompt(
  userDescription: string,
): Promise<string> {
  // Đây là prompt form mẫu (template) nhằm hướng dẫn GPT về cấu trúc đầu ra.
  // Đã thay đổi phần Examples để sử dụng các block ```example ... ```
  const fullPromptTemplate = String.raw`
  You are an AI that must produce a strictly formatted response.
  Dưới đây chỉ là prompt form mẫu, bạn chỉ được tuân theo format chứ không được lấy lại nội dung này.
  Toàn bộ content phải được tạo mới và bạn phải tuyệt đối trung thực trong việc tạo.
  Replace the placeholder [USER_DESCRIPTION] with the exact description (in English) provided by the user.
  Do not alter any other lines, spacing, punctuation, or wording.
  Do not insert any extra text beyond what the template specifies.
  Your final answer must match the template exactly, except for [USER_DESCRIPTION] which is replaced by the user’s description.

  ### **Description:**
  [USER_DESCRIPTION]

  ---
  ### **Input:**
  - The first line contains an integer n (placeholder constraints for n)
  - The second line contains n space-separated integers nums[i] (placeholder constraints for nums[i])
  - The third line contains a single integer target (placeholder constraints for target)
  - Example:
  \`\`\`
  {placeholder for input example}
  \`\`\`

  ### **Output:**
  - Print two space-separated integers (placeholder explanation for what they represent)
  - Example:
  \`\`\`
  {placeholder for output example}
  \`\`\`

  ---
  ### **Examples:**

  Example 1:
  \`\`\`
  Input: {placeholder}
  Output: {placeholder}
  Explanation: {placeholder}
  \`\`\`

  Example 2:
  \`\`\`
  Input: {placeholder}
  Output: {placeholder}
  Explanation: {placeholder}
  \`\`\`

  ---
  ### **Constraints:**
  - {placeholder for constraints}
  - {placeholder for constraints}
  - {placeholder for constraints}

  ---
  ### **Function Signature:**
  {placeholder for function signature}

  ---
  ### **Notes:**
  - {placeholder for notes}
  - {placeholder for additional notes}
  - {placeholder for follow-up or extended questions}
  `.trim();

  // Thay thế [USER_DESCRIPTION] bằng nội dung do người dùng cung cấp
  const mergedPrompt = fullPromptTemplate.replace(
    "[USER_DESCRIPTION]",
    userDescription,
  );

  try {
    const payload: ChatCompletionRequest = {
      model: "gpt-4o", // Tùy chỉnh model
      messages: [
        {
          role: "user",
          content: mergedPrompt,
        },
      ],
      temperature: 0,
      top_p: 1,
    };

    const response = await fetch("/api/chatgpt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const content = data?.content || "";

    console.log("===== GPT Response =====");
    console.log(content);
    console.log("========================");

    return content;
  } catch (error) {
    console.error("Error generating AI prompt:", error);
    throw error;
  }
}

/************************************************************
 * 2) Hàm parse để tách Examples từ chuỗi GPT trả về (nếu cần)
 ************************************************************/

/**
 * Hàm parseExamplesSection:
 * - Tìm phần "### **Examples:**" trong nội dung trả về
 * - Tìm các block Example n: ```example ... ```
 * - Tách Input, Output, Explanation bên trong mỗi block
 */
export function parseExamplesSection(responseContent: string) {
  // A) Tìm vùng Examples (sau '### **Examples:**')
  const examplesSectionRegex = /###\s+\*\*Examples:\*\*(?<examples>[\s\S]+)/;
  const examplesSectionMatch = examplesSectionRegex.exec(responseContent);
  if (!examplesSectionMatch?.groups?.examples) {
    return [];
  }

  const examplesSection = examplesSectionMatch.groups.examples;

  // B) Tìm từng Example block:
  //    Example <số>:
  //    ```example
  //       Input:
  //       ...
  //       Output:
  //       ...
  //       Explanation:
  //       ...
  //    ```
  const exampleRegex = /Example\s+(\d+):\s*```example\s*([\s\S]*?)```/g;
  const matches = Array.from(examplesSection.matchAll(exampleRegex));

  // C) Bên trong mỗi block, parse Input / Output / Explanation
  return matches.map((match) => {
    const exampleIndex = match[1]; // "1", "2", "3"...
    const block = match[2]; // Nội dung bên trong ```example

    // Regex tách Input/Output/Explanation
    const insideRegex =
      /Input:\s*([\s\S]*?)\s*Output:\s*([\s\S]*?)\s*Explanation:\s*([\s\S]*)/;
    const parsed = insideRegex.exec(block);

    return {
      id: `example-${Date.now()}-${Math.random()}`,
      index: Number(exampleIndex),
      input: (parsed?.[1] || "").trim(),
      output: (parsed?.[2] || "").trim(),
      explanation: (parsed?.[3] || "").trim(),
    };
  });
}
