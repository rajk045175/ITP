/**
 * NeoPath Client-Side Sandbox Code Runner
 * Supports JavaScript natively via V8 Function sandbox, plus beginner-friendly
 * Python, C, and Java execution & syntax validation for First-Year learning modules.
 */

const MAX_LOOP_ITERATIONS = 5000;

function formatVal(val) {
  if (val === undefined) return 'undefined';
  if (val === null) return 'null';
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
}

export function runJavaScriptCode(code, stdinText = '') {
  const logs = [];
  const startTime = performance.now();

  const mockConsole = {
    log: (...args) => logs.push(args.map(formatVal).join(' ')),
    warn: (...args) => logs.push('[WARN] ' + args.map(formatVal).join(' ')),
    error: (...args) => logs.push('[ERROR] ' + args.map(formatVal).join(' ')),
  };

  // Guard against accidental infinite while/for loops in beginner code
  let guardedCode = code.replace(
    /\b(while|for)\s*\(([^)]*)\)\s*\{/g,
    (match) => `${match} if (++__npSteps > ${MAX_LOOP_ITERATIONS}) throw new Error("Execution limit exceeded (${MAX_LOOP_ITERATIONS} iterations). Check for infinite loops.");`
  );

  try {
    const fn = new Function(
      'console',
      'STDIN',
      `let __npSteps = 0;\n${guardedCode}`
    );
    fn(mockConsole, stdinText);
    const elapsed = (performance.now() - startTime).toFixed(2);
    return {
      status: 'success',
      outputLines: logs.length > 0 ? logs : ['Program exited with code 0 (no output).'],
      elapsedMs: elapsed,
      runtime: 'Browser V8 Sandbox',
    };
  } catch (err) {
    const elapsed = (performance.now() - startTime).toFixed(2);
    return {
      status: 'error',
      outputLines: [`${err.name}: ${err.message}`],
      elapsedMs: elapsed,
      runtime: 'Browser V8 Sandbox',
    };
  }
}

/**
 * Beginner Python runner: translates common beginner Python constructs to JS
 * and executes in sandbox with clear line-numbered syntax checks.
 */
export function runPythonCode(code, stdinText = '') {
  const startTime = performance.now();
  const lines = code.split('\n');
  const stdinLines = stdinText.split('\n');
  let stdinIdx = 0;

  // Check basic syntax mistakes (missing colon on def/if/elif/else/for/while, unmatched quotes/parens)
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (/^(if|elif|else|for|while|def)\b/.test(trimmed) && !trimmed.endsWith(':')) {
      return {
        status: 'error',
        outputLines: [`SyntaxError on line ${i + 1}: expected ':' at end of "${trimmed}"`],
        elapsedMs: (performance.now() - startTime).toFixed(2),
        runtime: 'NeoPath Python Beginner Sandbox',
      };
    }
  }

  // Convert indentation-based Python blocks into JS
  const jsLines = [];
  const indentStack = [0];
  const declaredVars = new Set();

  function pyExprToJs(expr) {
    return expr
      .replace(/\bTrue\b/g, 'true')
      .replace(/\bFalse\b/g, 'false')
      .replace(/\bNone\b/g, 'null')
      .replace(/\band\b/g, '&&')
      .replace(/\bor\b/g, '||')
      .replace(/\bnot\s+/g, '!')
      .replace(/\/\/\s*/g, ' / ') // floor division handled roughly if needed
      .replace(/\blen\(([^)]+)\)/g, '($1).length')
      .replace(/\bint\(([^)]+)\)/g, 'parseInt($1, 10)')
      .replace(/\bfloat\(([^)]+)\)/g, 'parseFloat($1)')
      .replace(/\bstr\(([^)]+)\)/g, 'String($1)')
      .replace(/\binput\([^)]*\)/g, '__npInput()')
      .replace(/f(["'])(.*?)\1/g, (_, q, inner) => '`' + inner.replace(/\{([^}]+)\}/g, '${$1}') + '`');
  }

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const indent = raw.search(/\S/);
    while (indentStack.length > 1 && indent < indentStack[indentStack.length - 1]) {
      indentStack.pop();
      jsLines.push('}');
    }

    if (trimmed.startsWith('def ')) {
      const m = trimmed.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:$/);
      if (!m) {
        return {
          status: 'error',
          outputLines: [`SyntaxError on line ${i + 1}: invalid function definition "${trimmed}"`],
          elapsedMs: (performance.now() - startTime).toFixed(2),
          runtime: 'NeoPath Python Beginner Sandbox',
        };
      }
      jsLines.push(`function ${m[1]}(${m[2]}) {`);
      indentStack.push(indent + 4);
    } else if (trimmed.startsWith('if ')) {
      const cond = pyExprToJs(trimmed.slice(3, -1).trim());
      jsLines.push(`if (${cond}) {`);
      indentStack.push(indent + 4);
    } else if (trimmed.startsWith('elif ')) {
      const cond = pyExprToJs(trimmed.slice(5, -1).trim());
      jsLines.push(`else if (${cond}) {`);
      indentStack.push(indent + 4);
    } else if (trimmed === 'else:') {
      jsLines.push('else {');
      indentStack.push(indent + 4);
    } else if (trimmed.startsWith('while ')) {
      const cond = pyExprToJs(trimmed.slice(6, -1).trim());
      jsLines.push(`while (${cond}) { if (++__npSteps > ${MAX_LOOP_ITERATIONS}) throw new Error("Loop limit exceeded");`);
      indentStack.push(indent + 4);
    } else if (trimmed.startsWith('for ')) {
      const rangeMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\)\s*:$/);
      const listMatch = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+)\s*:$/);
      if (rangeMatch) {
        const v = rangeMatch[1];
        const args = rangeMatch[2].split(',').map((s) => pyExprToJs(s.trim()));
        const start = args.length === 1 ? '0' : args[0];
        const end = args.length === 1 ? args[0] : args[1];
        const step = args.length === 3 ? args[2] : '1';
        jsLines.push(`for (let ${v} = ${start}; ${v} < ${end}; ${v} += ${step}) { if (++__npSteps > ${MAX_LOOP_ITERATIONS}) throw new Error("Loop limit exceeded");`);
        indentStack.push(indent + 4);
      } else if (listMatch) {
        jsLines.push(`for (const ${listMatch[1]} of ${pyExprToJs(listMatch[2])}) {`);
        indentStack.push(indent + 4);
      } else {
        return {
          status: 'error',
          outputLines: [`SyntaxError on line ${i + 1}: unsupported for-loop syntax "${trimmed}"`],
          elapsedMs: (performance.now() - startTime).toFixed(2),
          runtime: 'NeoPath Python Beginner Sandbox',
        };
      }
    } else if (trimmed.startsWith('return ')) {
      jsLines.push(`return ${pyExprToJs(trimmed.slice(7))};`);
    } else if (trimmed.startsWith('print(')) {
      const inner = trimmed.slice(6, -1);
      jsLines.push(`console.log(${pyExprToJs(inner)});`);
    } else if (/^[a-zA-Z_]\w*\s*([+\-*/]?=)\s*.+/.test(trimmed)) {
      const assignMatch = trimmed.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch && !trimmed.includes('==')) {
        const varName = assignMatch[1];
        const rhs = pyExprToJs(assignMatch[2]);
        if (!declaredVars.has(varName)) {
          declaredVars.add(varName);
          jsLines.push(`let ${varName} = ${rhs};`);
        } else {
          jsLines.push(`${varName} = ${rhs};`);
        }
      } else {
        jsLines.push(`${pyExprToJs(trimmed)};`);
      }
    } else {
      jsLines.push(`${pyExprToJs(trimmed)};`);
    }
  }

  while (indentStack.length > 1) {
    indentStack.pop();
    jsLines.push('}');
  }

  const logs = [];
  const mockConsole = {
    log: (...args) => logs.push(args.map(formatVal).join(' ')),
  };
  const __npInput = () => {
    const v = stdinLines[stdinIdx] ?? '';
    stdinIdx += 1;
    return v;
  };

  try {
    const fn = new Function('console', '__npInput', `let __npSteps = 0;\n${jsLines.join('\n')}`);
    fn(mockConsole, __npInput);
    return {
      status: 'success',
      outputLines: logs.length > 0 ? logs : ['Program exited with code 0 (no output).'],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: 'NeoPath Python Beginner Sandbox',
    };
  } catch (err) {
    return {
      status: 'error',
      outputLines: [`RuntimeError: ${err.message}`],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: 'NeoPath Python Beginner Sandbox',
    };
  }
}

/**
 * Beginner C & Java runner: validates structure & semicolons, translates
 * beginner C/Java statements (variables, printf/System.out.println, if/else, for/while, arrays, functions)
 * to JS for safe browser execution.
 */
export function runCOrJavaCode(lang, code) {
  const startTime = performance.now();
  const isJava = lang === 'java';
  const runtimeLabel = isJava ? 'NeoPath Java Beginner Sandbox' : 'NeoPath C Beginner Sandbox';

  if (isJava && !/class\s+\w+/.test(code)) {
    return {
      status: 'error',
      outputLines: ['Compilation Error: Missing class declaration (e.g., public class Main { ... }).'],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: runtimeLabel,
    };
  }

  if (!isJava && !/int\s+main\s*\(/.test(code)) {
    return {
      status: 'error',
      outputLines: ['Compilation Error: Missing int main() entry point.'],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: runtimeLabel,
    };
  }

  // Check balanced braces
  let balance = 0;
  for (const ch of code) {
    if (ch === '{') balance += 1;
    if (ch === '}') balance -= 1;
    if (balance < 0) break;
  }
  if (balance !== 0) {
    return {
      status: 'error',
      outputLines: ['Compilation Error: Unmatched curly braces { }. Check your block opening and closing.'],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: runtimeLabel,
    };
  }

  // Basic semicolon check on statement lines
  const rawLines = code.split('\n');
  for (let i = 0; i < rawLines.length; i += 1) {
    const t = rawLines[i].trim();
    if (
      !t ||
      t.startsWith('//') ||
      t.startsWith('/*') ||
      t.startsWith('*') ||
      t.startsWith('#') ||
      t.startsWith('import ') ||
      t.startsWith('package ') ||
      t.endsWith('{') ||
      t.endsWith('}') ||
      t.endsWith(';') ||
      /^(if|else|for|while|public\s+class|class)\b/.test(t)
    ) {
      continue;
    }
    if (/\b(printf|System\.out\.println|System\.out\.print|return|int|float|double|char|String|boolean)\b/.test(t)) {
      return {
        status: 'error',
        outputLines: [`Compilation Error on line ${i + 1}: missing ';' at end of "${t}"`],
        elapsedMs: (performance.now() - startTime).toFixed(2),
        runtime: runtimeLabel,
      };
    }
  }

  // Extract body of main or translate statements cleanly
  let body = code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/^#.*$/gm, '')
    .replace(/^\s*import\s+.*;$/gm, '')
    .replace(/^\s*using\s+namespace\s+.*;$/gm, '');

  if (isJava) {
    body = body
      .replace(/public\s+class\s+\w+\s*\{/, '')
      .replace(/public\s+static\s+void\s+main\s*\([^)]*\)\s*\{/, 'function main() {')
      .replace(/public\s+static\s+(int|double|float|String|boolean|void)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (_, _t, fnName, params) => {
        const cleanParams = params
          .split(',')
          .filter(Boolean)
          .map((p) => p.trim().split(/\s+/).pop())
          .join(', ');
        return `function ${fnName}(${cleanParams}) {`;
      });
    // remove trailing class closing brace
    const lastBrace = body.lastIndexOf('}');
    if (lastBrace !== -1) {
      body = body.slice(0, lastBrace);
    }
  } else {
    body = body.replace(/\b(int|void|float|double)\s+(\w+)\s*\(([^)]*)\)\s*\{/g, (_, _t, fnName, params) => {
      const cleanParams = params
        .split(',')
        .filter(Boolean)
        .map((p) => p.trim().split(/\s+/).pop().replace(/\[\]/g, ''))
        .join(', ');
      return `function ${fnName}(${cleanParams}) {`;
    });
  }

  // Convert C/Java types & print statements to JS
  body = body
    .replace(/\b(int|float|double|char|String|boolean|long)\s+(\w+)\s*\[\s*\]\s*=\s*\{([^}]*)\}/g, 'let $2 = [$3]')
    .replace(/\b(int|float|double|char|String|boolean|long)\s+(\w+)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}/g, 'let $2 = [$3]')
    .replace(/\b(int|float|double|char|String|boolean|long)\s+/g, 'let ')
    .replace(/System\.out\.println\s*\(([\s\S]*?)\)\s*;/g, '__npPrint($1, true);')
    .replace(/System\.out\.print\s*\(([\s\S]*?)\)\s*;/g, '__npPrint($1, false);')
    .replace(/printf\s*\(\s*"([^"]*)"(?:\s*,\s*([^;)]+))?\s*\)\s*;/g, (_, fmt, args) => {
      const argList = args ? args : '';
      return `__npPrintf(${JSON.stringify(fmt)}${argList ? ', ' + argList : ''});`;
    })
    .replace(/\b(for|while)\s*\(([^)]*)\)\s*\{/g, (m) => `${m} if (++__npSteps > ${MAX_LOOP_ITERATIONS}) throw new Error("Loop limit exceeded");`);

  const outputBuffer = [''];
  function __npPrint(val, newline) {
    const str = formatVal(val);
    if (newline) {
      outputBuffer[outputBuffer.length - 1] += str;
      outputBuffer.push('');
    } else {
      outputBuffer[outputBuffer.length - 1] += str;
    }
  }
  function __npPrintf(fmt, ...args) {
    let idx = 0;
    const formatted = fmt
      .replace(/%(?:\.\d+)?[dfscl]/g, () => {
        const v = args[idx];
        idx += 1;
        return v !== undefined ? String(v) : '';
      })
      .replace(/\\n/g, '\n')
      .replace(/\\t/g, '\t');
    const parts = formatted.split('\n');
    outputBuffer[outputBuffer.length - 1] += parts[0];
    for (let i = 1; i < parts.length; i += 1) {
      outputBuffer.push(parts[i]);
    }
  }

  try {
    const fn = new Function(
      '__npPrint',
      '__npPrintf',
      `let __npSteps = 0;\n${body}\nif (typeof main === 'function') main();`
    );
    fn(__npPrint, __npPrintf);
    const linesOut = outputBuffer.filter((l, i) => !(i === outputBuffer.length - 1 && l === ''));
    return {
      status: 'success',
      outputLines: linesOut.length > 0 ? linesOut : ['Program exited with code 0 (no output).'],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: runtimeLabel,
    };
  } catch (err) {
    return {
      status: 'error',
      outputLines: [`Runtime / Compile Error: ${err.message}`],
      elapsedMs: (performance.now() - startTime).toFixed(2),
      runtime: runtimeLabel,
    };
  }
}

export function executeCode(language, code, stdinText = '') {
  if (language === 'javascript') return runJavaScriptCode(code, stdinText);
  if (language === 'python') return runPythonCode(code, stdinText);
  if (language === 'c' || language === 'java') return runCOrJavaCode(language, code);
  return {
    status: 'error',
    outputLines: [`Execution for ${language} is not supported in browser sandbox.`],
    elapsedMs: '0.00',
    runtime: 'NeoPath Sandbox',
  };
}
