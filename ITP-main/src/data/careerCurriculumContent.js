// Curated, topic-specific teaching content (objectives, step-by-step lessons,
// code demonstrations, hands-on exercises, and quizzes) for Career Studio modules.

const CURATED_MODULES = {
  'Python Fundamentals': {
    objectives: [
      'Understand Python syntax, indentation rules, and script execution.',
      'Write clean, readable Python programs using standard input/output.',
      'Use comments, docstrings, and built-in functions effectively.',
    ],
    lessons: [
      {
        id: 'l1',
        title: '1. Python Execution & Indentation',
        explanation:
          'Python uses indentation (4 spaces) instead of curly braces to define code blocks. Clean indentation is enforced by the interpreter and keeps AI scripts readable.',
        code: `# First AI-ready Python script
student_name = "Murugan"
year = 3
print(f"Welcome {student_name} to Year {year} AI Training")`,
      },
      {
        id: 'l2',
        title: '2. Built-in Functions & Type Inspection',
        explanation:
          'Use type(), len(), print(), and input() to inspect data shapes and interact with users before building data pipelines.',
        code: `scores = [88, 92, 79, 95]
print("Count:", len(scores))
print("Type:", type(scores))
print("Average:", sum(scores) / len(scores))`,
      },
    ],
    exercise: {
      title: 'Compute Student Attendance & Average Score',
      prompt:
        'Write a Python snippet that stores 3 subject marks in a list, computes the average, and prints "Eligible" if average >= 75.',
      starterCode: `marks = [82, 76, 90]\navg = sum(marks) / len(marks)\nprint("Average:", round(avg, 2))`,
      expectedOutput: 'Average: 82.67',
    },
    quiz: [
      {
        question: 'How does Python define blocks of code inside loops and functions?',
        options: ['Curly braces {}', 'Consistent indentation', 'Semicolons ;', 'BEGIN/END keywords'],
        correctIndex: 1,
      },
      {
        question: 'Which built-in function returns the number of items in a Python list?',
        options: ['count()', 'size()', 'len()', 'length()'],
        correctIndex: 2,
      },
    ],
  },
  'Variables, Data Types and Operators': {
    objectives: [
      'Distinguish int, float, str, and bool data types in Python.',
      'Apply arithmetic, comparison, and logical operators.',
      'Perform explicit type casting for numerical computations.',
    ],
    lessons: [
      {
        id: 'l1',
        title: '1. Primitive Types & Dynamic Typing',
        explanation:
          'Python binds types dynamically at runtime. Numerical features in ML are represented as int or float, while labels or flags use str and bool.',
        code: `cgpa = 8.74          # float
credits = 24         # int
is_eligible = cgpa >= 7.5 and credits >= 20  # bool
print(type(cgpa), is_eligible)`,
      },
      {
        id: 'l2',
        title: '2. Operators & Type Conversion',
        explanation:
          'Use // for floor division, ** for exponentiation, and int()/float() when parsing string inputs from CSV files.',
        code: `raw_score = "91.5"
numeric_score = float(raw_score)
scaled = numeric_score / 100
print(f"Normalized: {scaled:.3f}")`,
      },
    ],
    exercise: {
      title: 'Normalize Student CGPA to 0–1 Scale',
      prompt: 'Convert a string CGPA "8.5" to float and divide by 10.0 to normalize it.',
      starterCode: `cgpa_str = "8.5"\nnorm = float(cgpa_str) / 10.0\nprint(norm)`,
      expectedOutput: '0.85',
    },
    quiz: [
      {
        question: 'What is the result of 7 // 2 in Python?',
        options: ['3.5', '3', '4', '1'],
        correctIndex: 1,
      },
      {
        question: 'Which function converts the string "42" into an integer?',
        options: ['str(42)', 'float("42")', 'int("42")', 'num("42")'],
        correctIndex: 2,
      },
    ],
  },
  'NumPy': {
    objectives: [
      'Create multi-dimensional NumPy arrays (ndarray) for numerical computing.',
      'Perform vectorized arithmetic, slicing, and broadcasting.',
      'Compute mean, standard deviation, and dot products efficiently.',
    ],
    lessons: [
      {
        id: 'l1',
        title: '1. Vectorized Arrays vs Python Lists',
        explanation:
          'NumPy arrays store homogeneous data in contiguous memory, enabling fast vectorized operations essential for ML feature matrices.',
        code: `import numpy as np

features = np.array([78, 85, 92, 88])
normalized = (features - features.mean()) / features.std()
print("Normalized:", np.round(normalized, 2))`,
      },
      {
        id: 'l2',
        title: '2. 2D Matrices & Dot Product',
        explanation:
          'Linear models and neural networks compute predictions via matrix multiplication (np.dot or @).',
        code: `X = np.array([[1, 2], [3, 4]])
weights = np.array([0.5, 1.5])
predictions = X @ weights
print("Predictions:", predictions)`,
      },
    ],
    exercise: {
      title: 'Vectorized Z-Score Standardization',
      prompt: 'Create a NumPy array [10, 20, 30] and compute its mean and max.',
      starterCode: `import numpy as np\narr = np.array([10, 20, 30])\nprint(arr.mean(), arr.max())`,
      expectedOutput: '20.0 30',
    },
    quiz: [
      {
        question: 'Which operator performs matrix multiplication between two NumPy arrays?',
        options: ['&', '@', '%', '//'],
        correctIndex: 1,
      },
      {
        question: 'Why is NumPy preferred over Python lists for ML?',
        options: ['Supports mixed types only', 'Vectorized C-level execution & contiguous memory', 'No indexing support', 'Slower iteration'],
        correctIndex: 1,
      },
    ],
  },
  'Pandas': {
    objectives: [
      'Load, inspect, and filter tabular datasets using Pandas DataFrames.',
      'Handle missing values and compute group-by aggregations.',
      'Prepare clean feature tables for Scikit-Learn models.',
    ],
    lessons: [
      {
        id: 'l1',
        title: '1. DataFrames, Filtering & Missing Values',
        explanation:
          'A DataFrame represents labeled rows and columns. Always inspect .info(), .isna().sum(), and fillna() before modeling.',
        code: `import pandas as pd

df = pd.DataFrame({
    "student": ["Asha", "Karthik", "Divya"],
    "attendance": [92, None, 85],
    "score": [88, 79, 94]
})
df["attendance"] = df["attendance"].fillna(df["attendance"].mean())
print(df[df["score"] >= 85])`,
      },
    ],
    exercise: {
      title: 'Clean & Filter Student Records',
      prompt: 'Filter a DataFrame for students with score >= 80 and compute the mean attendance.',
      starterCode: `high_scorers = df[df["score"] >= 80]\nprint(high_scorers["attendance"].mean())`,
      expectedOutput: 'Mean attendance of high-scoring students',
    },
    quiz: [
      {
        question: 'Which Pandas method replaces missing (NaN) values in a column?',
        options: ['dropna()', 'fillna()', 'isna()', 'replace_null()'],
        correctIndex: 1,
      },
    ],
  },
};

export function getModuleLearningContent(moduleTitle, courseTitle, careerTitle) {
  if (CURATED_MODULES[moduleTitle]) {
    return CURATED_MODULES[moduleTitle];
  }

  const lower = moduleTitle.toLowerCase();
  const isPythonOrML =
    lower.includes('python') ||
    lower.includes('learning') ||
    lower.includes('regression') ||
    lower.includes('tree') ||
    lower.includes('cluster') ||
    lower.includes('neural') ||
    lower.includes('tensor') ||
    lower.includes('keras') ||
    lower.includes('cnn') ||
    lower.includes('llm') ||
    lower.includes('rag') ||
    lower.includes('token') ||
    lower.includes('embed') ||
    lower.includes('vector') ||
    lower.includes('flask') ||
    lower.includes('fastapi') ||
    lower.includes('statistics') ||
    lower.includes('algebra') ||
    lower.includes('probability') ||
    lower.includes('calculus') ||
    lower.includes('pandas') ||
    lower.includes('visualization');

  const isWeb =
    lower.includes('html') ||
    lower.includes('css') ||
    lower.includes('javascript') ||
    lower.includes('react') ||
    lower.includes('node') ||
    lower.includes('express') ||
    lower.includes('rest') ||
    lower.includes('api');

  const isSql = lower.includes('sql') || lower.includes('database') || lower.includes('dbms');
  const isDevOps =
    lower.includes('docker') ||
    lower.includes('kubernetes') ||
    lower.includes('ci/cd') ||
    lower.includes('linux') ||
    lower.includes('aws') ||
    lower.includes('cloud') ||
    lower.includes('git');

  const sampleCode = isPythonOrML
    ? `# ${moduleTitle} — Practical Demonstration (${courseTitle})\ndef run_step(data):\n    cleaned = [x for x in data if x is not None]\n    return round(sum(cleaned) / max(1, len(cleaned)), 2)\n\nprint("Result:", run_step([12, 18, 24, None, 30]))`
    : isWeb
    ? `// ${moduleTitle} — Practical Demonstration\nasync function fetchModuleData(endpoint) {\n  const response = await fetch(endpoint);\n  if (!response.ok) throw new Error("Request failed");\n  return response.json();\n}`
    : isSql
    ? `-- ${moduleTitle} — Query Demonstration\nSELECT department, COUNT(*) AS student_count, ROUND(AVG(cgpa), 2) AS avg_cgpa\nFROM students\nGROUP BY department\nORDER BY avg_cgpa DESC;`
    : isDevOps
    ? `# ${moduleTitle} — Configuration Demonstration\nFROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nCMD ["npm", "start"]`
    : `// ${moduleTitle} — Core Engineering Pattern\nfunction evaluateCriteria(score, threshold = 75) {\n  return score >= threshold ? "Meets Standard" : "Needs Review";\n}`;

  return {
    objectives: [
      `Master the core concepts and terminology of ${moduleTitle}.`,
      `Apply ${moduleTitle} techniques to real-world ${careerTitle} scenarios.`,
      `Validate understanding through hands-on practice and assessment.`,
    ],
    lessons: [
      {
        id: 'l1',
        title: `1. Core Concepts of ${moduleTitle}`,
        explanation: `${moduleTitle} is a foundational building block in ${courseTitle}. Understanding how it fits into the ${careerTitle} workflow helps you design reliable, maintainable solutions rather than ad-hoc scripts.`,
        code: sampleCode,
      },
      {
        id: 'l2',
        title: `2. Applied Patterns & Best Practices`,
        explanation: `When implementing ${moduleTitle} in production projects, focus on edge-case validation, clear modular structure, and measurable outputs so your work integrates cleanly with downstream modules.`,
        code: null,
      },
    ],
    exercise: {
      title: `Hands-On Lab: ${moduleTitle}`,
      prompt: `Review the demonstration above and implement a small working solution applying ${moduleTitle} for your ${courseTitle} project.`,
      starterCode: sampleCode,
      expectedOutput: `Verified ${moduleTitle} output ready for project integration.`,
    },
    quiz: [
      {
        question: `Why is ${moduleTitle} important in the ${careerTitle} roadmap?`,
        options: [
          'It is only used for documentation',
          `It provides core capabilities required for ${courseTitle} and its linked project`,
          'It replaces all testing and deployment steps',
          'It is optional for production systems',
        ],
        correctIndex: 1,
      },
      {
        question: `What should you verify before marking ${moduleTitle} complete?`,
        options: [
          'Only read the title',
          'Skip practical exercises',
          'Validate edge cases, test outputs, and connect concepts to the linked project',
          'Delete previous modules',
        ],
        correctIndex: 2,
      },
    ],
  };
}
