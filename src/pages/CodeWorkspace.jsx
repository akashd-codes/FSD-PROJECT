import { useEffect, useMemo, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import { useNavigate } from "react-router-dom";
import BackToDashboard from "../components/BackToDashboard.jsx";
import {
  Code2,
  BookOpen,
  Folder,
  FolderOpen,
  FolderPlus,
  FileCode,
  FilePlus,
  Play,
  Terminal,
  ChevronDown,
  ChevronRight,
  Save,
  Settings,
  PanelLeftClose,
  PanelBottomClose,
  Sparkles,
  Trash2,
  Loader2,
  Pencil,
} from "lucide-react";

import { apiRequest } from "../utils/api";

const STORAGE_KEY = "codepilot_workspace";

// Custom white + gold theme for the Monaco editor.
const defineGoldTheme = (monaco) => {
  monaco.editor.defineTheme("codepilot-gold", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "8A6508", fontStyle: "bold" },
      { token: "string", foreground: "2F7D5B" },
      { token: "number", foreground: "B45309" },
      { token: "comment", foreground: "8C7D5A", fontStyle: "italic" },
    ],
    colors: {
      "editor.background": "#FFFFFF",
      "editor.foreground": "#241C0C",
      "editor.lineHighlightBackground": "#FFF8E1",
      "editor.lineHighlightBorder": "#00000000",
      "editor.selectionBackground": "#F3D67588",
      "editorCursor.foreground": "#B8860B",
      "editorLineNumber.foreground": "#BCAA78",
      "editorLineNumber.activeForeground": "#8A6508",
      "editorIndentGuide.background1": "#F1E8CC",
      "scrollbarSlider.background": "#C9A22744",
      "scrollbarSlider.hoverBackground": "#C9A22777",
    },
  });
};

const defaultFiles = [
  {
    id: 1,
    name: "main.py",
    path: "",
    language: "python",
    content: `def greet(name):
    return f"Hello, {name}!"

print(greet("Developer"))

for i in range(1, 6):
    print("Number:", i)
`,
  },
  {
    id: 2,
    name: "app.js",
    path: "",
    language: "javascript",
    content: `function greet(name) {
    return "Hello, " + name;
}

console.log(greet("Developer"));
`,
  },
  {
    id: 3,
    name: "Main.java",
    path: "",
    language: "java",
    content: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, CodePilot!");
    }
}`,
  },
  {
    id: 4,
    name: "main.c",
    path: "",
    language: "c",
    content: `#include <stdio.h>

int main() {
    printf("Hello, CodePilot!\\n");

    for (int i = 1; i <= 5; i++) {
        printf("Number: %d\\n", i);
    }

    return 0;
}`,
  },
  {
    id: 5,
    name: "main.cpp",
    path: "",
    language: "cpp",
    content: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, CodePilot!" << endl;

    for (int i = 1; i <= 5; i++) {
        cout << "Number: " << i << endl;
    }

    cout << "Total: " << 20 + 30 << endl;

    return 0;
}`,
  },
];

const extensionLanguages = {
  py: "python",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  hh: "cpp",
  java: "java",
  ts: "typescript",
  tsx: "typescript",
  html: "html",
  css: "css",
  sql: "sql",
  json: "json",
};

const makeId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const normalizePath = (value = "") =>
  value.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");

const getLanguage = (name, existingLanguage) => {
  const extension = name.includes(".")
    ? name.split(".").pop().toLowerCase()
    : "";

  return extensionLanguages[extension] || existingLanguage || "plaintext";
};

const getSavedWorkspace = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return { files: defaultFiles, folders: [] };
    }

    const parsed = JSON.parse(saved);

    // Support the old format, which stored only an array of files.
    if (Array.isArray(parsed)) {
      const files = parsed.map((file) => ({
        ...file,
        path: normalizePath(file.path || ""),
        language: getLanguage(file.name, file.language),
      }));

      return {
        files: files.length ? files : defaultFiles,
        folders: [],
      };
    }

    if (parsed && Array.isArray(parsed.files)) {
      const files = parsed.files
        .filter(
          (file) =>
            file &&
            typeof file.name === "string" &&
            typeof file.content === "string"
        )
        .map((file) => ({
          ...file,
          id: file.id ?? makeId(),
          path: normalizePath(file.path || ""),
          language: getLanguage(file.name, file.language),
        }));

      const folders = Array.isArray(parsed.folders)
        ? parsed.folders
            .filter(
              (folder) => folder && typeof folder.path === "string"
            )
            .map((folder) => ({
              ...folder,
              id: folder.id ?? makeId(),
              name: folder.name || folder.path.split("/").pop(),
              path: normalizePath(folder.path),
            }))
        : [];

      return { files, folders };
    }
  } catch (error) {
    console.error("Could not load workspace:", error);
  }

  return { files: defaultFiles, folders: [] };
};

function CodeWorkspace() {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const selectionListenerRef = useRef(null);
  const [initialWorkspace] = useState(getSavedWorkspace);

  const [files, setFiles] = useState(initialWorkspace.files);
  const [folders, setFolders] = useState(initialWorkspace.folders);

  const [activeFileId, setActiveFileId] = useState(
    initialWorkspace.files[0]?.id ?? null
  );

  const [activeTab, setActiveTab] = useState("terminal");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);

  const [output, setOutput] = useState(
    "Welcome to CodePilot Workspace.\nSelect a Python, JavaScript, Java, C, or C++ file and click Run Code."
  );

  const [expandedFolders, setExpandedFolders] = useState({});
  const [selectedFolderPath, setSelectedFolderPath] = useState("");

  const [newItem, setNewItem] = useState(null);
  const [newItemName, setNewItemName] = useState("");

  const activeFile =
    files.find((file) => file.id === activeFileId) || null;

  useEffect(
    () => () => selectionListenerRef.current?.dispose(),
    []
  );

  const explainableLanguages = {
    python: "Python",
    javascript: "JavaScript",
    typescript: "TypeScript",
    java: "Java",
    c: "C",
    cpp: "C++",
    html: "HTML",
    css: "CSS",
    sql: "SQL",
  };

  const handleEditorMount = (editor) => {
    selectionListenerRef.current?.dispose();
    editorRef.current = editor;
    setHasSelection(false);
    selectionListenerRef.current = editor.onDidChangeCursorSelection(() => {
      const selection = editor.getSelection();
      const selectedText = selection
        ? editor.getModel()?.getValueInRange(selection)
        : "";

      setHasSelection(Boolean(selectedText?.trim()));
    });
  };

  const explainSelectedCode = () => {
    const editor = editorRef.current;
    const selection = editor?.getSelection();
    const selectedCode = selection
      ? editor.getModel()?.getValueInRange(selection)
      : "";
    const language = explainableLanguages[activeFile?.language];

    if (!selectedCode?.trim() || !language) return;

    navigate("/code-explainer", {
      state: {
        code: selectedCode,
        language,
        source: "workspace-selection",
      },
    });
  };

  // Automatically save workspace changes.
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ files, folders })
      );
    } catch (error) {
      console.error("Could not save workspace:", error);
    }
  }, [files, folders]);

  // Update editor content.
  const updateFileContent = (value) => {
    setFiles((previousFiles) =>
      previousFiles.map((file) =>
        file.id === activeFileId
          ? { ...file, content: value ?? "" }
          : file
      )
    );
  };

  // Open file.
  const openFile = (file) => {
    setActiveFileId(file.id);
  };

  // Expand or collapse folder.
  const toggleFolder = (path) => {
    setExpandedFolders((previous) => ({
      ...previous,
      [path]: !previous[path],
    }));
  };

  // Start creating a file or folder.
  const startCreate = (type, parentPath = "") => {
    setNewItem({
      type,
      parentPath: normalizePath(parentPath),
    });

    setNewItemName("");

    if (parentPath) {
      setExpandedFolders((previous) => ({
        ...previous,
        [parentPath]: true,
      }));
    }
  };

  const cancelCreate = () => {
    setNewItem(null);
    setNewItemName("");
  };

  // Create file or folder.
  const createItem = () => {
    if (!newItem) return;

    const name = newItemName.trim();

    if (!name || name.includes("/") || name.includes("\\")) {
      setOutput("Enter a valid name without slash characters.");
      return;
    }

    const parentPath = normalizePath(newItem.parentPath);

    const path = normalizePath(
      parentPath ? `${parentPath}/${name}` : name
    );

    if (newItem.type === "folder") {
      const exists =
        folders.some(
          (folder) =>
            folder.path.toLowerCase() === path.toLowerCase()
        ) ||
        files.some((file) =>
          normalizePath(
            file.path ? `${file.path}/${file.name}` : file.name
          ).toLowerCase() === path.toLowerCase()
        );

      if (exists) {
        setOutput(
          "A file or folder with this name already exists here."
        );
        return;
      }

      setFolders((previous) => [
        ...previous,
        {
          id: makeId(),
          name,
          path,
        },
      ]);

      setExpandedFolders((previous) => ({
        ...previous,
        [path]: true,
      }));
    } else {
      const exists =
        files.some(
          (file) =>
            normalizePath(file.path) === parentPath &&
            file.name.toLowerCase() === name.toLowerCase()
        ) ||
        folders.some(
          (folder) =>
            folder.path.toLowerCase() === path.toLowerCase()
        );

      if (exists) {
        setOutput(
          "A file or folder with this name already exists here."
        );
        return;
      }

      const file = {
        id: makeId(),
        name,
        path: parentPath,
        language: getLanguage(name),
        content: "",
      };

      setFiles((previous) => [...previous, file]);
      setActiveFileId(file.id);
      setActiveTab("terminal");
    }

    setSelectedFolderPath(parentPath);
    cancelCreate();
  };

  // Rename file.
  const renameFile = (file) => {
    const nextName = window.prompt(
      "Enter the new file name:",
      file.name
    );

    if (nextName === null) return;

    const name = nextName.trim();

    if (!name || name.includes("/") || name.includes("\\")) {
      window.alert("Enter a valid file name.");
      return;
    }

    const duplicate = files.some(
      (item) =>
        item.id !== file.id &&
        normalizePath(item.path) === normalizePath(file.path) &&
        item.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      window.alert(
        "A file with this name already exists in this folder."
      );
      return;
    }

    setFiles((previous) =>
      previous.map((item) =>
        item.id === file.id
          ? {
              ...item,
              name,
              language: getLanguage(name, item.language),
            }
          : item
      )
    );
  };

  // Rename folder and update all child paths.
  const renameFolder = (folder) => {
    const nextName = window.prompt(
      "Enter the new folder name:",
      folder.name
    );

    if (nextName === null) return;

    const name = nextName.trim();

    if (!name || name.includes("/") || name.includes("\\")) {
      window.alert("Enter a valid folder name.");
      return;
    }

    const parentPath = folder.path.includes("/")
      ? folder.path.slice(0, folder.path.lastIndexOf("/"))
      : "";

    const newPath = normalizePath(
      parentPath ? `${parentPath}/${name}` : name
    );

    const oldPath = folder.path;

    if (
      folders.some(
        (item) =>
          item.path !== oldPath &&
          item.path.toLowerCase() === newPath.toLowerCase()
      ) ||
      files.some(
        (file) =>
          normalizePath(
            file.path ? `${file.path}/${file.name}` : file.name
          ).toLowerCase() === newPath.toLowerCase()
      )
    ) {
      window.alert("A file or folder with this name already exists.");
      return;
    }

    const replacePath = (path) =>
      path === oldPath || path.startsWith(`${oldPath}/`)
        ? `${newPath}${path.slice(oldPath.length)}`
        : path;

    setFolders((previous) =>
      previous.map((item) => ({
        ...item,
        path: replacePath(item.path),
        name: item.path === oldPath ? name : item.name,
      }))
    );

    setFiles((previous) =>
      previous.map((file) => ({
        ...file,
        path: replacePath(normalizePath(file.path)),
      }))
    );

    setExpandedFolders((previous) => {
      const updated = {};

      Object.entries(previous).forEach(([path, value]) => {
        updated[replacePath(path)] = value;
      });

      return updated;
    });

    setSelectedFolderPath((previous) =>
      replacePath(previous)
    );
  };

  // Delete file.
  const deleteFile = (file) => {
    if (!window.confirm(`Delete "${file.name}"?`)) return;

    const updatedFiles = files.filter(
      (item) => item.id !== file.id
    );

    setFiles(updatedFiles);

    if (activeFileId === file.id) {
      setActiveFileId(updatedFiles[0]?.id ?? null);
    }
  };

  // Delete folder and everything inside it.
  const deleteFolder = (folder) => {
    const folderPath = folder.path;

    if (
      !window.confirm(
        `Delete folder "${folder.name}" and all files and folders inside it?`
      )
    ) {
      return;
    }

    const isInside = (path) =>
      path === folderPath || path.startsWith(`${folderPath}/`);

    const removedFileIds = files
      .filter((file) =>
        isInside(normalizePath(file.path))
      )
      .map((file) => file.id);

    const updatedFiles = files.filter(
      (file) => !isInside(normalizePath(file.path))
    );

    setFiles(updatedFiles);

    setFolders((previous) =>
      previous.filter((item) => !isInside(item.path))
    );

    if (removedFileIds.includes(activeFileId)) {
      setActiveFileId(updatedFiles[0]?.id ?? null);
    }

    setExpandedFolders((previous) => {
      const updated = {};

      Object.entries(previous).forEach(([path, value]) => {
        if (!isInside(path)) {
          updated[path] = value;
        }
      });

      return updated;
    });

    if (isInside(selectedFolderPath)) {
      setSelectedFolderPath("");
    }
  };

  // Manually save workspace.
  const saveWorkspace = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ files, folders })
      );

      setOutput(
        "Workspace and folder structure saved successfully in this browser."
      );

      setActiveTab("output");
      setTerminalOpen(true);
    } catch (error) {
      setOutput(`Unable to save workspace: ${error.message}`);
    }
  };

  // Execute code through the existing backend.
  const runCode = async () => {
    if (!activeFile) {
      setOutput("Please select a file first.");
      setActiveTab("terminal");
      setTerminalOpen(true);
      return;
    }

    const supportedLanguages = [
      "python",
      "javascript",
      "java",
      "c",
      "cpp",
    ];

    if (!supportedLanguages.includes(activeFile.language)) {
      setOutput(
        `Execution for ${activeFile.language} is not available yet.\n\nCurrently supported: Python, JavaScript, Java, C, and C++.`
      );

      setActiveTab("terminal");
      setTerminalOpen(true);
      return;
    }

    if (isRunning) return;

    setIsRunning(true);
    setActiveTab("terminal");
    setTerminalOpen(true);

    setOutput(
      `Running ${activeFile.name} (${activeFile.language})...\n`
    );

    try {
      const result = await apiRequest("/api/execute/run", {
        method: "POST",
        body: JSON.stringify({
          code: activeFile.content,
          language: activeFile.language,
        }),
      });

      let terminalOutput = "";

      if (result.output) {
        terminalOutput += result.output;
      }

      if (result.error) {
        terminalOutput +=
          (terminalOutput ? "\n" : "") + result.error;
      }

      if (!result.success) {
        setOutput(
          terminalOutput ||
            result.message ||
            "Execution failed. Please check your code."
        );
        return;
      }

      if (!terminalOutput) {
        terminalOutput =
          result.exitCode === 0
            ? "Program executed successfully. No output."
            : "Program finished without output.";
      }

      if (result.timedOut) {
        terminalOutput +=
          "\n\nExecution stopped: time limit reached.";
      }

      if (result.outputLimited) {
        terminalOutput +=
          "\n\nExecution stopped: output limit reached.";
      }

      setOutput(terminalOutput);
    } catch (error) {
      setOutput(
        error.message || "Unable to execute program."
      );
    } finally {
      setIsRunning(false);
    }
  };

  // Get direct child files of a folder.
  const filesInFolder = (path) =>
    files
      .filter(
        (file) => normalizePath(file.path) === path
      )
      .sort((a, b) => a.name.localeCompare(b.name));

  // Get direct child folders of a folder.
  const foldersInFolder = (path) =>
    folders
      .filter((folder) => {
        const parent = folder.path.includes("/")
          ? folder.path.slice(0, folder.path.lastIndexOf("/"))
          : "";

        return parent === path;
      })
      .sort((a, b) => a.name.localeCompare(b.name));

  // Render nested folder and file tree.
  const renderFolderContents = (
    parentPath = "",
    depth = 0
  ) => {
    const childFolders = foldersInFolder(parentPath);
    const childFiles = filesInFolder(parentPath);

    return (
      <>
        {childFolders.map((folder) => {
          const isExpanded = !!expandedFolders[folder.path];

          return (
            <div key={folder.id}>
              <div
                className={`cw-row group flex items-center gap-1 rounded-md pr-1 py-1.5 text-xs cursor-pointer ${
                  selectedFolderPath === folder.path
                    ? "bg-[#F3D675]/30 text-[#6B4E05] font-semibold"
                    : "text-[#6B5F45] hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
                }`}
                style={{
                  paddingLeft: `${10 + depth * 14}px`,
                }}
                onClick={() => {
                  setSelectedFolderPath(folder.path);
                  toggleFolder(folder.path);
                }}
              >
                {isExpanded ? (
                  <ChevronDown size={13} />
                ) : (
                  <ChevronRight size={13} />
                )}

                {isExpanded ? (
                  <FolderOpen
                    size={15}
                    className="text-[#A87B0A] shrink-0"
                  />
                ) : (
                  <Folder
                    size={15}
                    className="text-[#A87B0A] shrink-0"
                  />
                )}

                <span className="flex-1 truncate">
                  {folder.name}
                </span>

                <span className="hidden group-hover:flex items-center gap-1">
                  <button
                    title="New file in this folder"
                    onClick={(event) => {
                      event.stopPropagation();
                      startCreate("file", folder.path);
                    }}
                    className="p-1 hover:text-[#8A6508]"
                  >
                    <FilePlus size={13} />
                  </button>

                  <button
                    title="New folder inside this folder"
                    onClick={(event) => {
                      event.stopPropagation();
                      startCreate("folder", folder.path);
                    }}
                    className="p-1 hover:text-[#8A6508]"
                  >
                    <FolderPlus size={13} />
                  </button>

                  <button
                    title="Rename folder"
                    onClick={(event) => {
                      event.stopPropagation();
                      renameFolder(folder);
                    }}
                    className="p-1 hover:text-[#8A6508]"
                  >
                    <Pencil size={12} />
                  </button>

                  <button
                    title="Delete folder"
                    onClick={(event) => {
                      event.stopPropagation();
                      deleteFolder(folder);
                    }}
                    className="p-1 hover:text-red-700"
                  >
                    <Trash2 size={12} />
                  </button>
                </span>
              </div>

              {isExpanded && (
                <div>
                  {newItem &&
                    newItem.parentPath === folder.path && (
                      <NewItemInput
                        type={newItem.type}
                        value={newItemName}
                        onChange={setNewItemName}
                        onCreate={createItem}
                        onCancel={cancelCreate}
                        depth={depth + 1}
                      />
                    )}

                  {renderFolderContents(
                    folder.path,
                    depth + 1
                  )}
                </div>
              )}
            </div>
          );
        })}

        {childFiles.map((file) => (
          <div
            key={file.id}
            className={`cw-row group flex items-center justify-between rounded-md py-1.5 pr-1 cursor-pointer ${
              activeFileId === file.id
                ? "bg-[#F3D675]/30 text-[#6B4E05] font-semibold"
                : "text-[#6B5F45] hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
            }`}
            style={{
              paddingLeft: `${29 + depth * 14}px`,
            }}
            onClick={() => openFile(file)}
          >
            <div className="flex items-center gap-2 min-w-0">
              <FileCode size={14} className="shrink-0" />
              <span className="text-xs truncate">
                {file.name}
              </span>
            </div>

            <span className="hidden group-hover:flex items-center gap-1">
              <button
                title="Rename file"
                onClick={(event) => {
                  event.stopPropagation();
                  renameFile(file);
                }}
                className="p-1 text-[#7A6C4C] hover:text-[#8A6508]"
              >
                <Pencil size={12} />
              </button>

              <button
                title="Delete file"
                onClick={(event) => {
                  event.stopPropagation();
                  deleteFile(file);
                }}
                className="p-1 text-[#7A6C4C] hover:text-red-700"
              >
                <Trash2 size={13} />
              </button>
            </span>
          </div>
        ))}
      </>
    );
  };

  const activeFilePath = activeFile
    ? normalizePath(
        activeFile.path
          ? `${activeFile.path}/${activeFile.name}`
          : activeFile.name
      )
    : "";

  const allFilesSorted = useMemo(
    () =>
      [...files].sort((a, b) =>
        normalizePath(
          a.path ? `${a.path}/${a.name}` : a.name
        ).localeCompare(
          normalizePath(
            b.path ? `${b.path}/${b.name}` : b.name
          )
        )
      ),
    [files]
  );

  return (
    <div className="cw-root h-screen w-full overflow-hidden bg-[#FFFDF8] text-[#241C0C] flex flex-col">
      <ThemeStyles />
      <div className="cw-topline" />

      {/* HEADER */}
      <header className="h-16 shrink-0 border-b border-[#C9A227]/25 flex items-center justify-between px-5 bg-[#FFFAEC]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-[#6B5F45] hover:text-[#8A6508]"
            title="Toggle explorer"
          >
            <PanelLeftClose size={20} />
          </button>

          <BackToDashboard compact />

          <div className="flex items-center gap-2">
            <div className="cw-gold cw-float w-9 h-9 rounded-xl flex items-center justify-center text-[#2A1E05] shadow-lg shadow-[#8A6508]/25">
              <Code2 size={21} />
            </div>

            <div>
              <h1 className="cw-gold-text font-bold text-lg tracking-wide">
                CodePilot
              </h1>
              <p className="text-[10px] text-[#7A6C4C]">
                CODE WORKSPACE
              </p>
            </div>
          </div>

          <div className="hidden md:block h-7 w-px bg-[#C9A227]/30 mx-2" />

          <div className="hidden md:block">
            <p className="text-sm font-medium">My Workspace</p>
            <p className="text-xs text-[#7A6C4C]">
              Untitled Project
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={explainSelectedCode}
            disabled={!hasSelection || !explainableLanguages[activeFile?.language]}
            title="Explain selected code"
            className="flex items-center gap-2 rounded-lg border border-[#C9A227]/25 px-3 py-2 text-sm text-[#4A3F28] hover:bg-[#C9A227]/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <BookOpen size={16} />
            <span className="hidden md:inline">Explain selection</span>
          </button>

          <button
            onClick={saveWorkspace}
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border border-[#C9A227]/25 text-sm text-[#4A3F28] hover:bg-[#C9A227]/10"
          >
            <Save size={16} />
            Save
          </button>

          <button
            onClick={runCode}
            disabled={isRunning || !activeFile}
            className="flex items-center gap-2 px-4 py-2 rounded-lg cw-gold cw-shine text-[#2A1E05] shadow-md shadow-[#8A6508]/25 transition hover:-translate-y-0.5 hover:shadow-lg disabled:translate-y-0 disabled:opacity-60 text-sm font-semibold"
          >
            {isRunning ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Play size={16} fill="currentColor" />
            )}

            {isRunning ? "Running..." : "Run Code"}
          </button>

          <button
            className="p-2 text-[#6B5F45] hover:text-[#8A6508]"
            title="Settings"
          >
            <Settings size={19} />
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-1 min-h-0">
        {/* EXPLORER */}
        {sidebarOpen && (
          <aside className="cw-slide-left w-64 shrink-0 border-r border-[#C9A227]/25 bg-[#FFFAEC] flex flex-col">
            <div className="h-12 px-4 flex items-center justify-between border-b border-[#C9A227]/25">
              <span className="text-xs font-semibold text-[#6B5F45] tracking-wider">
                EXPLORER
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    startCreate("file", selectedFolderPath)
                  }
                  className="text-[#6B5F45] hover:text-[#8A6508]"
                  title="New file"
                >
                  <FilePlus size={17} />
                </button>

                <button
                  onClick={() =>
                    startCreate("folder", selectedFolderPath)
                  }
                  className="text-[#6B5F45] hover:text-[#8A6508]"
                  title="New folder"
                >
                  <FolderPlus size={17} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-2 pb-3">
              {newItem && newItem.parentPath === "" && (
                <NewItemInput
                  type={newItem.type}
                  value={newItemName}
                  onChange={setNewItemName}
                  onCreate={createItem}
                  onCancel={cancelCreate}
                  depth={0}
                />
              )}

              {renderFolderContents("", 0)}

              {files.length === 0 &&
                folders.length === 0 &&
                !newItem && (
                  <p className="px-3 py-4 text-xs text-[#8C7D5A]">
                    This workspace is empty. Create a file or folder to get started.
                  </p>
                )}
            </div>

            <div className="mt-auto p-4 border-t border-[#C9A227]/25">
              <div className="flex items-center gap-2 text-xs text-[#7A6C4C]">
                <Sparkles
                  size={14}
                  className="cw-twinkle text-[#A87B0A]"
                />
                AI Workspace
              </div>

              <p className="text-[10px] text-[#8C7D5A] mt-2">
                Your coding environment
              </p>
            </div>
          </aside>
        )}

        {/* EDITOR AREA */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* FILE TABS */}
          <div className="h-11 shrink-0 bg-[#FFFAEC] border-b border-[#C9A227]/25 flex items-center overflow-x-auto">
            {allFilesSorted.map((file) => {
              const fullPath = normalizePath(
                file.path
                  ? `${file.path}/${file.name}`
                  : file.name
              );

              return (
                <button
                  key={file.id}
                  onClick={() => openFile(file)}
                  title={fullPath}
                  className={`cw-tab h-full px-4 flex items-center gap-2 text-xs border-r border-[#C9A227]/25 whitespace-nowrap ${
                    activeFileId === file.id
                      ? "bg-white text-[#241C0C] border-t-2 border-t-[#C9A227]"
                      : "text-[#7A6C4C] hover:bg-[#C9A227]/10"
                  }`}
                >
                  <FileCode size={14} />
                  {file.name}
                </button>
              );
            })}

            {allFilesSorted.length === 0 && (
              <span className="px-4 text-xs text-[#8C7D5A]">
                No files open
              </span>
            )}
          </div>

          {/* EDITOR TOOLBAR */}
          <div className="h-10 shrink-0 flex items-center justify-between px-4 border-b border-[#C9A227]/25 bg-white">
            <div className="flex items-center gap-2 text-xs text-[#6B5F45] min-w-0">
              <span>Workspace</span>

              {activeFilePath && (
                <>
                  <span>/</span>
                  <span className="text-[#241C0C] truncate">
                    {activeFilePath}
                  </span>
                </>
              )}
            </div>

            <span className="text-xs text-[#6B5F45]">
              {activeFile?.language?.toUpperCase() || "NO FILE"}
            </span>
          </div>

          {/* MONACO EDITOR */}
          <div className="flex-1 min-h-0">
            {activeFile ? (
              <Editor
                key={activeFileId}
                height="100%"
                language={activeFile.language}
                theme="codepilot-gold"
                beforeMount={defineGoldTheme}
                loading={<Loader2 size={28} className="animate-spin text-[#B8860B]" />}
                value={activeFile.content}
                onChange={updateFileContent}
                onMount={handleEditorMount}
                options={{
                  fontSize: 14,
                  minimap: { enabled: true },
                  cursorBlinking: "smooth",
                  cursorSmoothCaretAnimation: "on",
                  smoothScrolling: true,
                  automaticLayout: true,
                  lineNumbers: "on",
                  wordWrap: "on",
                  scrollBeyondLastLine: false,
                  tabSize: 4,
                  insertSpaces: true,
                  autoClosingBrackets: "always",
                  autoClosingQuotes: "always",
                  formatOnPaste: true,
                  formatOnType: true,
                  suggestOnTriggerCharacters: true,
                  quickSuggestions: true,
                  padding: {
                    top: 16,
                    bottom: 16,
                  },
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-[#7A6C4C]">
                <Code2 size={42} className="cw-bob mb-3 text-[#B8860B]" />
                <p className="text-sm">No file selected</p>
                <p className="text-xs mt-1">
                  Create a file or select one from the Explorer.
                </p>
              </div>
            )}
          </div>

          {/* TERMINAL */}
          {terminalOpen && (
            <section className="cw-slide-up h-52 shrink-0 border-t border-[#C9A227]/25 bg-[#FFFAEC] flex flex-col">
              <div className="h-10 shrink-0 flex items-center justify-between px-4 border-b border-[#C9A227]/25">
                <div className="flex items-center gap-5">
                  <button
                    onClick={() => setActiveTab("terminal")}
                    className={`text-xs flex items-center gap-2 h-10 ${
                      activeTab === "terminal"
                        ? "text-[#A87B0A] border-b-2 border-[#C9A227]"
                        : "text-[#7A6C4C]"
                    }`}
                  >
                    <Terminal size={14} />
                    TERMINAL
                  </button>

                  <button
                    onClick={() => setActiveTab("output")}
                    className={`text-xs h-10 ${
                      activeTab === "output"
                        ? "text-[#A87B0A] border-b-2 border-[#C9A227]"
                        : "text-[#7A6C4C]"
                    }`}
                  >
                    OUTPUT
                  </button>

                  <button
                    onClick={() => setActiveTab("problems")}
                    className={`text-xs h-10 ${
                      activeTab === "problems"
                        ? "text-[#A87B0A] border-b-2 border-[#C9A227]"
                        : "text-[#7A6C4C]"
                    }`}
                  >
                    PROBLEMS
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setOutput("")}
                    className="text-[#7A6C4C] hover:text-[#8A6508] text-xs"
                  >
                    Clear
                  </button>

                  <button
                    onClick={() => setTerminalOpen(false)}
                    className="text-[#7A6C4C] hover:text-[#8A6508]"
                    title="Close panel"
                  >
                    <PanelBottomClose size={16} />
                  </button>
                </div>
              </div>

              {isRunning && <div className="cw-progress" />}

              <div className="flex-1 overflow-auto bg-white p-4">
                <pre key={activeTab} className="cw-slide-up text-xs text-[#4A3F28] whitespace-pre-wrap font-mono">
                  {activeTab === "problems"
                    ? "No problems to display."
                    : output}
                </pre>
              </div>
            </section>
          )}

          {!terminalOpen && (
            <button
              onClick={() => setTerminalOpen(true)}
              className="h-8 shrink-0 bg-[#FFFAEC] border-t border-[#C9A227]/25 text-xs text-[#6B5F45] hover:text-[#8A6508]"
            >
              Show Terminal
            </button>
          )}
        </main>
      </div>

      {/* STATUS BAR */}
      <footer className="cw-gold h-6 shrink-0 flex items-center justify-between px-4 text-[10px] font-semibold text-[#2A1E05]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Code2 size={11} />
            {isRunning ? "Running" : "Ready"}
          </span>

          <span>CodePilot Workspace</span>
        </div>

        <div className="flex items-center gap-4">
          <span>
            {activeFile?.language?.toUpperCase() || " "}
          </span>
          <span>UTF-8</span>
          <span>Spaces: 4</span>
        </div>
      </footer>
    </div>
  );
}

// White + gold animations.
function ThemeStyles() {
  return (
    <style>{`
      .cw-gold { background-image: linear-gradient(110deg,#D4AF37,#F9E79F 30%,#D4AF37 55%,#C59B27 75%,#D4AF37); background-size: 250% auto; animation: cw-pan 5s linear infinite; }
      .cw-gold-text { background: linear-gradient(90deg,#8A6508,#C9A227,#E8C65A,#A87B0A,#8A6508); background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent; animation: cw-pan 5s linear infinite; }
      .cw-topline { height: 3px; flex-shrink: 0; background: linear-gradient(90deg,#B8860B,#F9E79F,#C9A227,#F9E79F,#B8860B); background-size: 200% auto; animation: cw-pan 3s linear infinite; }
      .cw-shine { position: relative; overflow: hidden; }
      .cw-shine::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 35%; pointer-events: none; background: linear-gradient(90deg,transparent,rgba(255,255,255,.8),transparent); transform: translateX(-150%) skewX(-20deg); animation: cw-sweep 4s ease-in-out infinite; }
      .cw-float { animation: cw-pan 5s linear infinite, cw-float 4s ease-in-out infinite; }
      .cw-bob { animation: cw-float 3s ease-in-out infinite; }
      .cw-twinkle { animation: cw-twinkle 2.4s ease-in-out infinite; }
      .cw-slide-left { animation: cw-left .4s ease backwards; }
      .cw-slide-up { animation: cw-up .35s ease backwards; }
      .cw-row { animation: cw-left .35s ease backwards; transition: transform .2s, background-color .2s; }
      .cw-row:hover { transform: translateX(4px); }
      .cw-tab { transition: background-color .2s, color .2s; }
      .cw-progress { height: 3px; flex-shrink: 0; overflow: hidden; background: #FBF0CF; }
      .cw-progress::after { content: ""; display: block; width: 40%; height: 100%; background: linear-gradient(90deg,transparent,#C9A227,#F3D675,transparent); animation: cw-load 1.1s ease-in-out infinite; }

      @keyframes cw-pan { to { background-position: 200% center; } }
      @keyframes cw-sweep { 0%,55% { transform: translateX(-150%) skewX(-20deg); } 100% { transform: translateX(450%) skewX(-20deg); } }
      @keyframes cw-float { 50% { translate: 0 -4px; } }
      @keyframes cw-twinkle { 50% { transform: scale(1.35) rotate(20deg); opacity: .55; } }
      @keyframes cw-left { from { opacity: 0; transform: translateX(-16px); } }
      @keyframes cw-up { from { opacity: 0; transform: translateY(24px); } }
      @keyframes cw-load { from { transform: translateX(-100%); } to { transform: translateX(260%); } }

      @media (prefers-reduced-motion: reduce) {
        .cw-root [class*="cw-"], .cw-root [class*="cw-"]::after { animation: none !important; transition: none !important; }
      }
    `}</style>
  );
}

// Input used to create a new file or folder.
function NewItemInput({
  type,
  value,
  onChange,
  onCreate,
  onCancel,
  depth = 0,
}) {
  return (
    <div
      className="px-2 py-2"
      style={{ marginLeft: `${depth * 14}px` }}
    >
      <input
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") onCreate();
          if (event.key === "Escape") onCancel();
        }}
        placeholder={
          type === "folder" ? "Folder name" : "example.py"
        }
        className="w-full bg-white border border-[#C9A227] rounded-md px-2 py-2 text-xs outline-none"
      />

      <div className="flex gap-3 mt-2">
        <button
          onClick={onCreate}
          className="cw-gold text-xs font-semibold text-[#2A1E05] px-2 py-1 rounded hover:brightness-105"
        >
          Create {type === "folder" ? "folder" : "file"}
        </button>

        <button
          onClick={onCancel}
          className="text-xs text-[#6B5F45] hover:text-[#8A6508]"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default CodeWorkspace;