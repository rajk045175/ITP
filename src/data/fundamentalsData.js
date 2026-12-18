export const FUNDAMENTALS_LANGUAGES = [
  {
    id: 'c',
    name: 'C Programming',
    shortName: 'C',
    runnerLang: 'c',
    tagline: 'Build a rock-solid foundation in memory, syntax, and structured logic.',
    accent: '#2563eb',
    topics: [
      {
        id: 'c-intro',
        title: 'Introduction to C',
        explanation:
          'C is a fast, structured programming language created by Dennis Ritchie. Every C program starts execution from the main() function and uses #include <stdio.h> for standard input and output.',
        example: `#include <stdio.h>\n\nint main() {\n    printf("Welcome to C Programming!\\n");\n    return 0;\n}`,
        exercisePrompt:
          'Modify the program below so it prints "Hello NeoPath!" on the console.',
        starterCode: `#include <stdio.h>\n\nint main() {\n    printf("Change me\\n");\n    return 0;\n}`,
        expectedOutput: 'Hello NeoPath!',
        hint: 'Replace "Change me" inside printf with "Hello NeoPath!".',
      },
      {
        id: 'c-vars',
        title: 'Variables and data types',
        explanation:
          'Variables store data in memory. Common C data types are int (whole numbers), float (decimals), and char (single characters). Use %d for int, %f for float, and %c for char in printf.',
        example: `#include <stdio.h>\n\nint main() {\n    int age = 18;\n    printf("Age: %d\\n", age);\n    return 0;\n}`,
        exercisePrompt:
          'Declare an integer variable named score with value 95 and print "Score: 95".',
        starterCode: `#include <stdio.h>\n\nint main() {\n    int score = 0;\n    printf("Score: %d\\n", score);\n    return 0;\n}`,
        expectedOutput: 'Score: 95',
        hint: 'Set int score = 95;',
      },
      {
        id: 'c-operators',
        title: 'Operators',
        explanation:
          'Operators perform arithmetic (+, -, *, /, %) and comparisons (==, !=, >, <). The modulo operator % gives the remainder after integer division.',
        example: `#include <stdio.h>\n\nint main() {\n    int a = 10, b = 3;\n    printf("Sum: %d\\n", a + b);\n    printf("Remainder: %d\\n", a % b);\n    return 0;\n}`,
        exercisePrompt:
          'Compute the product of a = 7 and b = 6 and print only the result (42).',
        starterCode: `#include <stdio.h>\n\nint main() {\n    int a = 7, b = 6;\n    printf("%d\\n", a + b);\n    return 0;\n}`,
        expectedOutput: '42',
        hint: 'Change a + b to a * b.',
      },
      {
        id: 'c-cond',
        title: 'Conditional statements',
        explanation:
          'if, else if, and else let your program make decisions based on boolean conditions.',
        example: `#include <stdio.h>\n\nint main() {\n    int marks = 78;\n    if (marks >= 50) {\n        printf("Pass\\n");\n    } else {\n        printf("Retry\\n");\n    }\n    return 0;\n}`,
        exercisePrompt:
          'Check if num = 12 is even (num % 2 == 0) and print "Even".',
        starterCode: `#include <stdio.h>\n\nint main() {\n    int num = 12;\n    if (num % 2 == 0) {\n        printf("Odd\\n");\n    }\n    return 0;\n}`,
        expectedOutput: 'Even',
        hint: 'Update the printf text inside the if block to "Even".',
      },
      {
        id: 'c-loops',
        title: 'Loops',
        explanation:
          'Loops repeat a block of code. A for loop is ideal when you know how many times to repeat; a while loop repeats as long as a condition stays true.',
        example: `#include <stdio.h>\n\nint main() {\n    for (int i = 1; i <= 3; i++) {\n        printf("%d\\n", i);\n    }\n    return 0;\n}`,
        exercisePrompt: 'Print the sum of numbers from 1 to 5 (output should be 15).',
        starterCode: `#include <stdio.h>\n\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 5; i++) {\n        sum = sum + i;\n    }\n    printf("%d\\n", 0);\n    return 0;\n}`,
        expectedOutput: '15',
        hint: 'Print sum instead of 0.',
      },
      {
        id: 'c-functions',
        title: 'Functions',
        explanation:
          'Functions break a program into reusable, named blocks that accept parameters and return a result.',
        example: `#include <stdio.h>\n\nint add(int x, int y) {\n    return x + y;\n}\n\nint main() {\n    printf("%d\\n", add(4, 5));\n    return 0;\n}`,
        exercisePrompt:
          'Complete the square function so square(6) prints 36.',
        starterCode: `#include <stdio.h>\n\nint square(int n) {\n    return n;\n}\n\nint main() {\n    printf("%d\\n", square(6));\n    return 0;\n}`,
        expectedOutput: '36',
        hint: 'Return n * n inside square().',
      },
      {
        id: 'c-arrays',
        title: 'Arrays',
        explanation:
          'An array stores multiple values of the same type in contiguous memory, indexed starting at 0.',
        example: `#include <stdio.h>\n\nint main() {\n    int nums[] = {10, 20, 30};\n    printf("%d\\n", nums[1]);\n    return 0;\n}`,
        exercisePrompt:
          'Print the third element (index 2) of marks[] = {45, 72, 88, 91}.',
        starterCode: `#include <stdio.h>\n\nint main() {\n    int marks[] = {45, 72, 88, 91};\n    printf("%d\\n", marks[0]);\n    return 0;\n}`,
        expectedOutput: '88',
        hint: 'Use marks[2] instead of marks[0].',
      },
    ],
    assessment: [
      {
        id: 'c-q1',
        question: 'Which format specifier prints an integer in C?',
        options: ['%s', '%d', '%c', '%f'],
        correctIdx: 1,
        explanation: '%d is used for decimal integers, %f for floats, and %c for characters.',
      },
      {
        id: 'c-q2',
        question: 'What is the index of the first element in a C array?',
        options: ['1', '-1', '0', 'Depends on size'],
        correctIdx: 2,
        explanation: 'Arrays in C are zero-indexed, so the first element is at index 0.',
      },
      {
        id: 'c-q3',
        question: 'Which header file provides printf()?',
        options: ['<math.h>', '<stdlib.h>', '<stdio.h>', '<string.h>'],
        correctIdx: 2,
        explanation: '<stdio.h> stands for Standard Input Output header.',
      },
    ],
  },
];
