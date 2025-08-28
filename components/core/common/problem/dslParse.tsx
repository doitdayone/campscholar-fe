interface Variable {
  type: string;
  name: string;
  subtype?: string;
}

interface ParsedDSL {
  variables: Variable[];
  inputVariables: string[];
  outputVariables: string[];
}

const parseDSL = (dsl: string | null | undefined): ParsedDSL => {
  if (!dsl || typeof dsl !== "string") {
    return {
      variables: [],
      inputVariables: [],
      outputVariables: [],
    };
  }

  const normalizedDSL = dsl.replace(/\\n/g, "\n");

  const lines = normalizedDSL
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean); // lọc bỏ dòng rỗng

  const variables: Variable[] = [];
  const inputVariables: string[] = [];
  const outputVariables: string[] = [];

  lines.forEach((line) => {
    const parts = line.split(/\s+/);

    if (line.startsWith("input")) {
      if (parts.length >= 3) {
        const [, type, name, subtype] = parts;
        variables.push({ type, name, subtype });
        inputVariables.push(name);
      }
    } else if (line.startsWith("output")) {
      if (parts.length >= 2) {
        outputVariables.push(parts[1]);
      }
    } else {
      if (parts.length >= 2) {
        const [type, name, subtype] = parts;
        variables.push({ type, name, subtype });
      }
    }
  });

  return { variables, inputVariables, outputVariables };
};


const javaTypeMap: Record<string, string> = {
  int: "int",
  double: "double",
  char: "char",
  string: "String",
};

export const generateJava = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code =
    `import java.util.Scanner;\nimport java.util.Arrays;\n\n` +
    `public class Main {\n  public static void main(String[] args) {\n` +
    `    Scanner scanner = new Scanner(System.in);\n\n`;

  variables.forEach(({ type, name, subtype }) => {
    const javaTypeMap: Record<string, string> = {
      int: "int",
      double: "double",
      char: "char",
      string: "String",
    };

    if (type === "array") {
      const arraySubtype = javaTypeMap[subtype || "string"] || "String";
      code += `    String[] ${name}Str = scanner.nextLine().split(" ");\n`;

      if (arraySubtype === "int") {
        code += `    int[] ${name} = Arrays.stream(${name}Str).mapToInt(Integer::parseInt).toArray();\n`;
      } else if (arraySubtype === "double") {
        code += `    double[] ${name} = Arrays.stream(${name}Str).mapToDouble(Double::parseDouble).toArray();\n`;
      } else {
        code += `    String[] ${name} = ${name}Str;\n`;
      }
    } else {
      const javaType = javaTypeMap[type] || "String";
      if (inputVariables.includes(name)) {
        let inputMethod = "Line";
        if (type === "int") inputMethod = "Int";
        if (type === "double") inputMethod = "Double";
        if (type === "char") inputMethod = "().charAt(0)";

        code += `    ${javaType} ${name} = scanner.next${inputMethod}();\n`;
      } else {
        code += `    ${javaType} ${name};\n`;
      }
    }
  });

  code += `\n    // Code here\n\n`;

  outputVariables.forEach((varName) => {
    code += `    System.out.println(${varName});\n`;
  });

  code += `\n    // End\n    scanner.close();\n  }\n}`;
  return code;
};

export const generatePython = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code = "";

  variables.forEach(({ type, name, subtype }) => {
    if (type === "array") {
      code += `${name} = input().split()\n`;
      if (subtype === "int") code += `${name} = list(map(int, ${name}))\n`;
      if (subtype === "double") code += `${name} = list(map(float, ${name}))\n`;
    } else {
      if (inputVariables.includes(name)) {
        code += `${name} = input()\n`;
        if (type === "int") code += `${name} = int(${name})\n`;
        if (type === "double") code += `${name} = float(${name})\n`;
      } else {
        code += `${name} = None\n`;
      }
    }
  });

  code += `\n# Code here\n\n`;

  outputVariables.forEach((varName) => {
    code += `print(${varName})\n`;
  });

  code += `\n# End\n`;
  return code;
};

export const generateCsharp = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code = `using System;\nusing System.Linq;\n\nclass Program {\n  static void Main() {\n`;

  variables.forEach(({ type, name, subtype }) => {
    const csharpTypeMap: Record<string, string> = {
      int: "int",
      double: "double",
      char: "char",
      string: "string",
    };

    if (type === "array") {
      const arrayType = csharpTypeMap[subtype || "string"] || "string";
      if (arrayType === "int") {
        code += `    int[] ${name} = Console.ReadLine().Split(' ').Select(int.Parse).ToArray();\n`;
      } else if (arrayType === "double") {
        code += `    double[] ${name} = Console.ReadLine().Split(' ').Select(double.Parse).ToArray();\n`;
      } else {
        code += `    string[] ${name} = Console.ReadLine().Split(' ');\n`;
      }
    } else {
      const csharpType = csharpTypeMap[type] || "string";
      if (inputVariables.includes(name)) {
        if (type === "char") {
          code += `    ${csharpType} ${name} = Console.ReadLine()[0];\n`;
        } else if (type === "int" || type === "double") {
          code += `    ${csharpType} ${name} = ${csharpType}.Parse(Console.ReadLine());\n`;
        } else {
          code += `    ${csharpType} ${name} = Console.ReadLine();\n`;
        }
      } else {
        code += `    ${csharpType} ${name};\n`;
      }
    }
  });

  code += `\n    // Code here\n\n`;

  outputVariables.forEach((varName) => {
    code += `    Console.WriteLine(${varName});\n`;
  });

  code += `\n    // End\n  }\n}`;
  return code;
};

export const generateCpp = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code = `#include <iostream>\n#include <vector>\n#include <sstream>\nusing namespace std;\n\nint main() {\n`;

  variables.forEach(({ type, name, subtype }) => {
    const cppTypeMap: Record<string, string> = {
      int: "int",
      double: "double",
      char: "char",
      string: "string",
    };

    if (type === "array") {
      const arrayType = cppTypeMap[subtype || "string"] || "string";
      code += `    vector<${arrayType}> ${name};\n    string input_${name};\n    getline(cin, input_${name});\n    stringstream ss_${name}(input_${name});\n    ${arrayType} temp;\n    while (ss_${name} >> temp) ${name}.push_back(temp);\n`;
    } else {
      const cppType = cppTypeMap[type] || "string";
      if (inputVariables.includes(name)) {
        code += `    ${cppType} ${name};\n    cin >> ${name};\n`;
      } else {
        code += `    ${cppType} ${name};\n`;
      }
    }
  });

  code += `\n    // Code here\n\n`;

  outputVariables.forEach((varName) => {
    code += `    cout << ${varName} << endl;\n`;
  });

  code += `\n    // End\n    return 0;\n}`;
  return code;
};

export const generateJavascript = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code = `const readline = require('readline');\nconst rl = readline.createInterface({ input: process.stdin, output: process.stdout });\n\n`;

  variables.forEach(({ type, name, subtype }) => {
    if (type === "array") {
      code += `let ${name} = [];\n`;
    } else {
      code += `let ${name} = null;\n`;
    }
  });

  code += `\n// Code here\n\n`;

  if (inputVariables.length > 0) {
    code += `rl.question('Enter values: ', (input) => {\n    const inputs = input.split(' ');\n`;

    inputVariables.forEach((name, index) => {
      code += `    ${name} = inputs[${index}];\n`;
    });

    outputVariables.forEach((varName) => {
      code += `    console.log(${varName});\n`;
    });

    code += `    rl.close();\n});\n`;
  } else {
    outputVariables.forEach((varName) => {
      code += `console.log(${varName});\n`;
    });
  }

  code += `\n// End\n`;
  return code;
};

export const generateC = (dsl: string): string => {
  const { variables, inputVariables, outputVariables } = parseDSL(dsl);
  let code = `#include <stdio.h>\n\nint main() {\n`;

  // Khai báo biến
  variables.forEach(({ type, name, subtype }) => {
    const cTypeMap: Record<string, string> = {
      int: "int",
      double: "double",
      char: "char",
      string: "char", // Xử lý chuỗi đặc biệt
    };

    if (type === "array") {
      const arrayType = cTypeMap[subtype || "int"] || "int";
      code += `    ${arrayType} ${name}[100]; // Adjust size as needed\n`;
    } else if (type === "string") {
      code += `    char ${name}[100]; // Assuming max length of 100\n`;
    } else {
      code += `    ${cTypeMap[type] || "int"} ${name};\n`;
    }
  });

  code += `\n    // Input handling\n`;

  // Xử lý nhập liệu
  inputVariables.forEach((name) => {
    const variable = variables.find((v) => v.name === name);
    if (variable) {
      if (variable.type === "string") {
        code += `    scanf("%s", ${name});\n`;
      } else if (variable.type === "char") {
        code += `    scanf(" %c", &${name});\n`; // Dấu cách tránh lỗi buffer
      } else {
        code += `    scanf("%lf", &${name});\n`;
      }
    }
  });

  code += `\n    // Code here\n\n`;

  // Xuất dữ liệu
  outputVariables.forEach((varName) => {
    code += `    printf("%s\\n", ${varName});\n`;
  });

  code += `\n    return 0;\n}`;
  return code;
};

export const getParsedCode = (dsl: string, languageName: string): string => {
  switch (languageName.toLowerCase()) {
    case "java":
      return generateJava(dsl);
    case "python":
      return generatePython(dsl);
    case "csharp":
      return generateCsharp(dsl);
    case "cpp":
      return generateCpp(dsl);
    case "c":
      return generateC(dsl);
    case "javascript":
      return generateJavascript(dsl);
    default:
      return "";
  }
};
