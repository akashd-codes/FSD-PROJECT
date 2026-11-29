
const { spawn } = require("node:child_process");
const { randomUUID } = require("node:crypto");

const DOCKER_PATH = process.env.DOCKER_PATH || "docker";

const MAX_CODE_SIZE = 50 * 1024;
const MAX_OUTPUT_SIZE = 64 * 1024;
const EXECUTION_TIMEOUT = 10000;
const MAX_CONCURRENT_PER_USER = 2;

const activeExecutions = new Map();

const runtimes = {
  python: {
    image: "python:3.12-slim",
    command: ["python", "-I", "-"],
    user: "65534:65534",
    tmpfs:
      "/tmp:rw,noexec,nosuid,size=16m,uid=65534,gid=65534",
  },

  javascript: {
    image: "node:22-alpine",
    command: ["node", "-"],
    user: "1000:1000",
    tmpfs:
      "/tmp:rw,noexec,nosuid,size=16m,uid=1000,gid=1000",
  },

  java: {
    image: "eclipse-temurin:21-jdk-jammy",
    entrypoint: "sh",
    command: [
      "-c",
      "cat > /tmp/Main.java && javac -d /tmp /tmp/Main.java && java -Djava.io.tmpdir=/tmp -cp /tmp Main",
    ],
    user: "1000:1000",
    tmpfs:
      "/tmp:rw,noexec,nosuid,size=32m,uid=1000,gid=1000",
  },

  c: {
    image: "gcc:14",
    entrypoint: "sh",
    command: [
      "-c",
      "gcc -x c -o /tmp/main - && chmod +x /tmp/main && /tmp/main",
    ],
    user: "1000:1000",
    tmpfs:
      "/tmp:rw,exec,nosuid,size=32m,uid=1000,gid=1000,mode=1777",
  },

  cpp: {
    image: "gcc:14",
    entrypoint: "sh",
    command: [
      "-c",
      "g++ -std=c++17 -x c++ -o /tmp/main - && chmod +x /tmp/main && /tmp/main",
    ],
    user: "1000:1000",
    tmpfs:
      "/tmp:rw,exec,nosuid,size=32m,uid=1000,gid=1000,mode=1777",
  },
};

function runCode(req, res) {
  const { code, language } = req.body;
  const userId = req.userId;

  if (!code || typeof code !== "string") {
    return res.status(400).json({
      success: false,
      message: "Please provide code to execute.",
    });
  }

  if (Buffer.byteLength(code, "utf8") > MAX_CODE_SIZE) {
    return res.status(400).json({
      success: false,
      message: "Code is too large. Maximum size is 50 KB.",
    });
  }

  const runtime = runtimes[language];

  if (!runtime) {
    return res.status(400).json({
      success: false,
      message: "This programming language is not supported yet.",
    });
  }

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
  }

  const currentCount = activeExecutions.get(userId) || 0;

  if (currentCount >= MAX_CONCURRENT_PER_USER) {
    return res.status(429).json({
      success: false,
      message: "Too many executions. Please wait.",
    });
  }

  activeExecutions.set(userId, currentCount + 1);

  const containerName = `codepilot-${randomUUID()}`;

  const dockerArgs = [
    "run",
    "--name",
    containerName,
    "--rm",
    "-i",
    "--network",
    "none",
    "--memory",
    "128m",
    "--memory-swap",
    "128m",
    "--cpus",
    "0.5",
    "--pids-limit",
    "32",
    "--read-only",
    "--tmpfs",
    runtime.tmpfs,
    "--cap-drop",
    "ALL",
    "--security-opt",
    "no-new-privileges:true",
    "--user",
    runtime.user,
    "--ulimit",
    "nofile=64:64",
    "--ulimit",
    "fsize=1048576:1048576",
  ];

  if (runtime.entrypoint) {
    dockerArgs.push("--entrypoint", runtime.entrypoint);
  }

  dockerArgs.push(runtime.image, ...runtime.command);

  let child;

  try {
    child = spawn(DOCKER_PATH, dockerArgs, {
      stdio: ["pipe", "pipe", "pipe"],
    });
  } catch (error) {
    activeExecutions.delete(userId);

    return res.status(500).json({
      success: false,
      message: `Could not start Docker: ${error.message}`,
    });
  }

  let output = "";
  let errorOutput = "";
  let timedOut = false;
  let outputLimitReached = false;
  let finished = false;

  const timer = setTimeout(() => {
    timedOut = true;
    child.kill("SIGTERM");
  }, EXECUTION_TIMEOUT);

  function appendOutput(current, chunk) {
    const remaining =
      MAX_OUTPUT_SIZE - Buffer.byteLength(current);

    if (remaining <= 0) {
      outputLimitReached = true;
      child.kill("SIGTERM");
      return current;
    }

    const buffer = Buffer.from(chunk);
    const next = buffer
      .subarray(0, remaining)
      .toString("utf8");

    if (buffer.length > remaining) {
      outputLimitReached = true;
      child.kill("SIGTERM");
    }

    return current + next;
  }

  child.stdout.on("data", (chunk) => {
    output = appendOutput(output, chunk);
  });

  child.stderr.on("data", (chunk) => {
    errorOutput = appendOutput(errorOutput, chunk);
  });

  child.stdin.on("error", () => {});

  function finish(result) {
    if (finished) return;

    finished = true;
    clearTimeout(timer);

    const count = activeExecutions.get(userId) || 0;

    if (count <= 1) {
      activeExecutions.delete(userId);
    } else {
      activeExecutions.set(userId, count - 1);
    }

    if (!res.headersSent) {
      res.json(result);
    }
  }

  child.on("error", (error) => {
    finish({
      success: false,
      language,
      output,
      error: error.message,
      message: `Could not start Docker: ${error.message}`,
      exitCode: null,
      timedOut: false,
      outputLimited: false,
    });
  });

  child.on("close", (exitCode) => {
    finish({
      success:
        exitCode === 0 &&
        !timedOut &&
        !outputLimitReached,
      language,
      output,
      error: timedOut
        ? "Execution timed out after 10 seconds."
        : outputLimitReached
          ? "Output limit exceeded."
          : errorOutput,
      exitCode,
      timedOut,
      outputLimited: outputLimitReached,
    });
  });

  child.stdin.end(code);
}

module.exports = { runCode };
