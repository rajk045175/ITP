export const COMPILER_MODES = [
  'Single File Compiler',
  'Multi File Compiler',
  'HTML/CSS/JS',
  'Frontend Technology',
];

export const LANGUAGES = [
  { id: 'python', name: 'Python', label: 'Python', ext: 'py' },
  { id: 'java', name: 'Java', label: 'Java', ext: 'java' },
  { id: 'c', name: 'C', label: 'C', ext: 'c' },
  { id: 'cpp', name: 'C++', label: 'C++', ext: 'cpp' },
  { id: 'javascript', name: 'JavaScript', label: 'JavaScript', ext: 'js' },
];

export const FRONTEND_TECHS = [
  { id: 'vanilla', label: 'Vanilla JS + DOM' },
  { id: 'bootstrap', label: 'Responsive Card UI' },
];

export const SINGLE_FILE_TEMPLATES = {
  javascript: `// NeoPAT Open IDE — JavaScript
function solveTwoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) return [map.get(diff), i];
    map.set(nums[i], i);
  }
  return [];
}

const result = solveTwoSum([2, 7, 11, 15], 9);
console.log("Indices:", JSON.stringify(result));
`,
  python: `# NeoPAT Open IDE — Python 3
def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []

print(two_sum([2, 7, 11, 15], 9))
`,
  java: `// NeoPAT Open IDE — Java 17
import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from NeoPAT Open IDE!");
    }
}
`,
  cpp: `// NeoPAT Open IDE — C++ 17
#include <iostream>
using namespace std;

int main() {
    cout << "Hello from NeoPAT Open IDE!" << endl;
    return 0;
}
`,
  c: `// NeoPAT Open IDE — C
#include <stdio.h>

int main() {
    printf("Hello from NeoPAT Open IDE!\\n");
    return 0;
}
`,
};

export const INITIAL_MULTI_FILES = [
  {
    id: 'f-1',
    name: 'main.js',
    folder: 'src',
    content: `// Entry file — src/main.js
console.log("Multi-file workspace ready!");
const greet = (name) => \`Welcome to NeoPAT IDE, \${name}\`;
console.log(greet("MURUGAN"));
`,
  },
  {
    id: 'f-2',
    name: 'utils.js',
    folder: 'src',
    content: `// Helper functions — src/utils.js
function sumArray(arr) {
  return arr.reduce((a, b) => a + b, 0);
}
console.log("Sum:", sumArray([10, 20, 30]));
`,
  },
  {
    id: 'f-3',
    name: 'README.md',
    folder: 'root',
    content: `# NeoPAT Multi-File Project
Edit files in the explorer, create new files/folders, and run JavaScript files directly.
`,
  },
];

export const INITIAL_WEB_CODE = {
  html: `<div class="card">
  <h2>NeoPAT Live Preview</h2>
  <p>Edit HTML, CSS, or JavaScript and click Refresh Preview.</p>
  <button id="demoBtn">Click Me</button>
  <span id="counter">Clicks: 0</span>
</div>`,
  css: `body {
  font-family: Inter, system-ui, sans-serif;
  background: #f4f6fa;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  margin: 0;
}
.card {
  background: #ffffff;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #e5e9f2;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  text-align: center;
}
button {
  background: #2563eb;
  color: #ffffff;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  margin-right: 10px;
}`,
  js: `let count = 0;
const btn = document.getElementById('demoBtn');
const counter = document.getElementById('counter');
if (btn && counter) {
  btn.addEventListener('click', () => {
    count += 1;
    counter.textContent = 'Clicks: ' + count;
  });
}`,
};

export const FRONTEND_TECH_TEMPLATES = {
  vanilla: {
    html: `<main class="panel">
  <h3>Student Progress Widget</h3>
  <div class="bar"><div class="fill" style="width: 78%"></div></div>
  <p>78% Completed</p>
</main>`,
    css: `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 24px; }
.panel { background: #1e293b; padding: 20px; border-radius: 10px; border: 1px solid #334155; }
.bar { height: 8px; background: #334155; border-radius: 999px; overflow: hidden; margin: 12px 0; }
.fill { height: 100%; background: #38bdf8; }`,
    js: `console.log("Frontend Technology preview loaded.");`,
  },
  bootstrap: {
    html: `<section class="grid">
  <div class="box"><h4>Algorithms</h4><span>24 Solved</span></div>
  <div class="box"><h4>System Design</h4><span>8 Modules</span></div>
</section>`,
    css: `body { font-family: system-ui, sans-serif; background: #f8fafc; padding: 20px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.box { background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; }
.box h4 { margin: 0 0 6px; color: #0f172a; }
.box span { color: #2563eb; font-weight: 600; font-size: 13px; }`,
    js: `console.log("Responsive Card UI ready.");`,
  },
};
