import { NextRequest, NextResponse } from "next/server";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  stream: boolean;
  temperature: number;
  max_tokens: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatCompletionRequest;

    const apiKey = process.env.OPENAI_API_KEY;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: body.messages,
        stream: false,
        temperature: body.temperature,
        max_tokens: body.max_tokens,
      }),
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const data = await response.json();

    const content = data.choices[0].message.content;

    return NextResponse.json({ content }, { status: 200 });
  } catch (error) {
    console.error("Error in /api/chatgpt route:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
