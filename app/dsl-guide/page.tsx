"use client";

import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { getParsedCode } from "@/components/core/common/problem/dslParse";

export default function CodeTemplateGuide() {
  const [language, setLanguage] = useState<"en" | "vi">("en");
  const [dsl, setDsl] = useState<string>("# Enter DSL here\n");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("java");
  // ✅ Log dsl mỗi khi nó thay đổi
  useEffect(() => {
    console.log("Raw DSL from Monaco Editor:", dsl);
    console.log("DSL JSON Format:", JSON.stringify(dsl));
  }, [dsl, selectedLanguage]);

  const guideContent = {
    en: {
      title: "Code Template Guide",
      description: "Learn how to structure a code template correctly.",
      section1: "1️⃣ Declare Variables",
      section1_desc: "Each variable should be declared using the format:",
      example1: `int age
double height
string name
char gender
array scores int`,
      section1_types: "✅ Supported Data Types:",
      types: [
        { type: "int", desc: "Integer (whole numbers)" },
        { type: "double", desc: "Floating-point numbers" },
        { type: "string", desc: "Text data" },
        { type: "char", desc: "Single character" },
        {
          type: "array <name> <type>",
          desc: "Array of values (must specify type)",
        },
      ],
      section2: "2️⃣ Input Data",
      section2_desc: "To receive user input, use the following format:",
      example2: `input int age
input double height
input string name
input array scores int`,
      section3: "3️⃣ Output Data",
      section3_desc: "To print values, use the format:",
      example3: `output age
output name`,
      switchText: "Switch to Vietnamese",
      dslTitle: "📝 Try Your Own DSL",
      dslDescription:
        "Enter a DSL script below to generate code in your selected programming language.",
      generatedCode: "Generated Code:",
      selectLang: "Select Language:",
    },
    vi: {
      title: "Hướng Dẫn Viết Code Template",
      description: "Tìm hiểu cách viết code template đúng chuẩn.",
      section1: "1️⃣ Khai Báo Biến",
      section1_desc: "Mỗi biến cần được khai báo theo định dạng:",
      example1: `int age
double height
string name
char gender
array scores int`,
      section1_types: "✅ Các Kiểu Dữ Liệu Hỗ Trợ:",
      types: [
        { type: "int", desc: "Số nguyên (không có phần thập phân)" },
        { type: "double", desc: "Số thực (có phần thập phân)" },
        { type: "string", desc: "Dữ liệu văn bản" },
        { type: "char", desc: "Một ký tự đơn" },
        {
          type: "array <tên biến> <kiểu dữ liệu>",
          desc: "Mảng giá trị (cần chỉ rõ kiểu dữ liệu)",
        },
      ],
      section2: "2️⃣ Nhập Dữ Liệu",
      section2_desc: "Để nhận giá trị từ người dùng, sử dụng định dạng:",
      example2: `input int age
input double height
input string name
input array scores int`,
      section3: "3️⃣ Xuất Dữ Liệu",
      section3_desc: "Để in giá trị ra màn hình, sử dụng định dạng:",
      example3: `output age
output name`,
      switchText: "Chuyển sang Tiếng Anh",
      dslTitle: "📝 Thử Viết DSL Của Bạn",
      dslDescription:
        "Nhập một đoạn DSL bên dưới để tạo mã nguồn trong ngôn ngữ lập trình bạn chọn.",
      generatedCode: "Mã Nguồn Được Tạo:",
      selectLang: "Chọn Ngôn Ngữ:",
    },
  };

  return (
    <div className="flex h-screen flex-col md:flex-row">
      {/* Cột trái - Hướng dẫn */}
      <div className="w-full overflow-auto p-6 md:w-1/2">
        {/* Nút chuyển đổi ngôn ngữ */}
        <button
          onClick={() => setLanguage(language === "en" ? "vi" : "en")}
          className="mb-4 rounded-md bg-blue-500 px-4 py-2 text-white"
        >
          {guideContent[language].switchText}
        </button>

        {/* Tiêu đề */}
        <h1 className="text-2xl font-bold">{guideContent[language].title}</h1>
        <p className="mt-2 text-gray-700">
          {guideContent[language].description}
        </p>

        {/* Hướng dẫn khai báo biến */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold">
            {guideContent[language].section1}
          </h2>
          <p className="text-gray-600">
            {guideContent[language].section1_desc}
          </p>
          <pre className="mt-2 rounded-md bg-gray-200 p-3">
            {guideContent[language].example1}
          </pre>
        </div>

        {/* Hướng dẫn nhập dữ liệu */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold">
            {guideContent[language].section2}
          </h2>
          <p className="text-gray-600">
            {guideContent[language].section2_desc}
          </p>
          <pre className="mt-2 rounded-md bg-gray-200 p-3">
            {guideContent[language].example2}
          </pre>
        </div>

        {/* Hướng dẫn xuất dữ liệu */}
        <div className="mt-6">
          <h2 className="text-lg font-semibold">
            {guideContent[language].section3}
          </h2>
          <p className="text-gray-600">
            {guideContent[language].section3_desc}
          </p>
          <pre className="mt-2 rounded-md bg-gray-200 p-3">
            {guideContent[language].example3}
          </pre>
        </div>
      </div>

      {/* Cột phải - Monaco Editor */}
      <div className="w-full overflow-auto border-l p-6 md:w-1/2">
        <h2 className="text-lg font-semibold">
          {guideContent[language].dslTitle}
        </h2>
        <p className="text-gray-600">{guideContent[language].dslDescription}</p>
        <Editor
          height="200px"
          defaultLanguage="plaintext"
          value={dsl}
          onChange={(value) => setDsl(value || "")}
          className="mt-3 w-full rounded-md border"
        />
        {/* Chọn ngôn ngữ */}
        <div className="mt-4 flex items-center gap-4">
          <label className="font-semibold">
            {guideContent[language].selectLang}
          </label>
          <select
            className="border p-2"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
          >
            <option value="java">Java</option>
            <option value="python">Python</option>
            <option value="csharp">C#</option>
            <option value="cpp">C++</option>
            <option value="javascript">JavaScript</option>
            <option value="c">C</option>
          </select>
        </div>
        {/* Hiển thị mã nguồn được tạo */}
        <h3 className="text-md mt-4 font-semibold">
          {guideContent[language].generatedCode}
        </h3>
        <pre className="mt-2 whitespace-pre-wrap rounded-md bg-gray-200 p-3">
          {getParsedCode(dsl, selectedLanguage)}
        </pre>
      </div>
    </div>
  );
}
