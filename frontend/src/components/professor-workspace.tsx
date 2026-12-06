"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Circle,
  Code2,
  Diamond,
  Eraser,
  Hand,
  Highlighter,
  LoaderCircle,
  Mic,
  MicOff,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  Plus,
  Redo2,
  Shapes,
  Square,
  Star,
  Trash2,
  Triangle,
  Type,
  Undo2,
  Wand2,
  X,
  type LucideIcon,
} from "lucide-react";
import { DefaultColorStyle, DefaultSizeStyle, type Editor, GeoShapeGeoStyle, Tldraw, useValue } from "tldraw";
import { useVoiceProfessor } from "@/hooks/use-voice-professor";
import { useTheme } from "@/lib/theme";
import { useLocalSessions } from "@/hooks/use-local-sessions";
import { importPdfToBoard } from "@/lib/pdf-actions";
import { uploadCourseFiles } from "@/lib/rag-client";
import { CoursePanel } from "@/components/course-panel";
import { CodeCellShapeUtil, createCodeCell } from "@/shapes/code-cell-shape";
import { PdfShapeUtil } from "@/shapes/pdf-shape";

// The rail shows six tools. Pen and Shapes each stand for a small family, chosen in the
// options panel that opens beside the rail.
type RailTool = "select" | "hand" | "pen" | "shapes" | "text" | "eraser";

const RAIL_TOOLS: Array<{ id: RailTool; label: string; icon: LucideIcon }> = [
  { id: "select", label: "Select", icon: MousePointer2 },
  { id: "hand", label: "Pan", icon: Hand },
  { id: "pen", label: "Pens", icon: Pencil },
  { id: "shapes", label: "Shapes", icon: Shapes },
  { id: "text", label: "Text", icon: Type },
  { id: "eraser", label: "Erase", icon: Eraser },
];

const PENS = [
  { id: "draw", label: "Pen", icon: Pencil },
  { id: "highlight", label: "Marker", icon: Highlighter },
  { id: "laser", label: "Laser pointer (fades away)", icon: Wand2 },
] as const;

type GeoKind = "rectangle" | "ellipse" | "triangle" | "diamond" | "star";
const SHAPE_KINDS: Array<{ id: GeoKind | "arrow" | "line"; label: string; icon: LucideIcon }> = [
  { id: "rectangle", label: "Rectangle", icon: Square },
  { id: "ellipse", label: "Circle", icon: Circle },
  { id: "triangle", label: "Triangle", icon: Triangle },
  { id: "diamond", label: "Diamond", icon: Diamond },
  { id: "star", label: "Star", icon: Star },
  { id: "arrow", label: "Arrow", icon: MoveUpRight },
  { id: "line", label: "Line", icon: Minus },
];

type InkColor = "black" | "grey" | "red" | "orange" | "yellow" | "green" | "light-green" | "blue" | "light-blue" | "violet" | "light-violet" | "light-red";
// tldraw's own colour names, with the swatch shown for each ("black" is the ink colour: white on a dark board).
const INK_COLORS: Array<{ id: InkColor; label: string; swatch: string }> = [
  { id: "black", label: "Ink", swatch: "var(--ax-ink)" },
  { id: "grey", label: "Grey", swatch: "#9fa8b2" },
  { id: "red", label: "Red", swatch: "#e03131" },
  { id: "light-red", label: "Pink", swatch: "#f87777" },
  { id: "orange", label: "Orange", swatch: "#e16919" },
  { id: "yellow", label: "Yellow", swatch: "#f1ac4b" },
  { id: "green", label: "Green", swatch: "#099268" },
  { id: "light-green", label: "Light green", swatch: "#4cb05e" },
  { id: "blue", label: "Blue", swatch: "#4465e9" },
  { id: "light-blue", label: "Light blue", swatch: "#4ba1f1" },
  { id: "violet", label: "Violet", swatch: "#ae3ec9" },
  { id: "light-violet", label: "Lilac", swatch: "#e085f4" },
];

type InkSize = "s" | "m" | "l" | "xl";
const INK_SIZES: Array<{ id: InkSize; label: string; dot: number }> = [
  { id: "s", label: "Fine", dot: 5 },
  { id: "m", label: "Medium", dot: 9 },
  { id: "l", label: "Thick", dot: 13 },
  { id: "xl", label: "Extra thick", dot: 18 },
];

/** Which rail button a tldraw tool belongs to. */
function railOf(toolId: string): RailTool {
  if (toolId === "draw" || toolId === "highlight" || toolId === "laser") return "pen";
  if (toolId === "geo" || toolId === "arrow" || toolId === "line") return "shapes";
  if (toolId === "hand" || toolId === "text" || toolId === "eraser") return toolId;
  return "select";
}

const SHAPE_UTILS = [CodeCellShapeUtil, PdfShapeUtil];

// tldraw licence (free trial, valid until 2027-03-16). Not a secret: tldraw keys are checked in
// the browser, so every visitor receives it anyway. Kept in code so a clipped Vercel value can't
// hide the board.
const TLDRAW_LICENSE_KEY =
  "tldraw-2027-03-16/WyJaQnZ5S0p2UyIsWyIqIl0sMTYsIjIwMjctMDMtMTYiXQ.dODks7qfv4bCgNoQmznA041pWVwmJv5GhfGi7PwsQyEqPIb772ETO9RbIQyjJNeq+AmK9HloIagNQLI4l2lmKQ";

export function ProfessorWorkspace() {
  const activeEditorRef = useRef<Editor | null>(null);
  const [mountedEditor, setMountedEditor] = useState<{
    sessionId: string;
    editor: Editor;
  } | null>(null);
  const [pen, setPen] = useState<(typeof PENS)[number]["id"]>("draw");
  const [shapeKind, setShapeKind] = useState<(typeof SHAPE_KINDS)[number]["id"]>("rectangle");
  const [inkColor, setInkColor] = useState<InkColor>("black");
  const [inkSize, setInkSize] = useState<InkSize>("m");
  const [pdfNotice, setPdfNotice] = useState<string | null>(null);
  const [sessionsOpen, setSessionsOpen] = useState(false);
  const [courseOpen, setCourseOpen] = useState(false);
  const [libraryVersion, setLibraryVersion] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const localSessions = useLocalSessions();
  const editor =
    mountedEditor?.sessionId === localSessions.activeSessionId ? mountedEditor.editor : null;
  // Read the tool from the board itself, so the rail stays right when the board switches
  // tools on its own (after a shape is drawn it goes back to Select).
  const toolId = useValue("live tool", () => editor?.getCurrentToolId() ?? "select", [editor]);
  const activeTool = railOf(toolId);
  const activeSession = localSessions.sessions.find(
    (session) => session.id === localSessions.activeSessionId,
  );
  const voice = useVoiceProfessor({
    editor,
    sessionId: localSessions.activeSessionId ?? "loading-session",
    onTranscriptChange: (transcript) => {
      if (localSessions.activeSessionId) {
        localSessions.saveTranscript(localSessions.activeSessionId, transcript);
      }
    },
  });
  const isLive = voice.status === "connected" && !voice.isMuted;
  const theme = useTheme();

  useEffect(() => {
    editor?.user.updateUserPreferences({ colorScheme: theme });
  }, [editor, theme]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setShowWelcome(localStorage.getItem("trace-welcome-seen") !== "true");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function dismissWelcome() {
    localStorage.setItem("trace-welcome-seen", "true");
    setShowWelcome(false);
  }

  async function startFromWelcome() {
    dismissWelcome();
    await voice.toggleVoice();
  }

  function pickShape(kind: (typeof SHAPE_KINDS)[number]["id"]) {
    setShapeKind(kind);
    if (!editor) return;
    if (kind === "arrow" || kind === "line") { editor.setCurrentTool(kind); return; }
    editor.setStyleForNextShapes(GeoShapeGeoStyle, kind);
    editor.setCurrentTool("geo");
  }

  function selectTool(tool: RailTool) {
    if (!editor) return;
    if (tool === "pen") editor.setCurrentTool(pen);
    else if (tool === "shapes") pickShape(shapeKind);
    else editor.setCurrentTool(tool);
  }

  function pickPen(next: (typeof PENS)[number]["id"]) {
    setPen(next);
    editor?.setCurrentTool(next);
  }

  // Colour and thickness apply to what you draw next, and to anything currently selected.
  function pickColor(color: InkColor) {
    setInkColor(color);
    if (!editor) return;
    editor.run(() => {
      editor.setStyleForNextShapes(DefaultColorStyle, color);
      if (editor.getSelectedShapeIds().length) editor.setStyleForSelectedShapes(DefaultColorStyle, color);
    });
  }

  function pickSize(size: InkSize) {
    setInkSize(size);
    if (!editor) return;
    editor.run(() => {
      editor.setStyleForNextShapes(DefaultSizeStyle, size);
      if (editor.getSelectedShapeIds().length) editor.setStyleForSelectedShapes(DefaultSizeStyle, size);
    });
  }

  function addCodeCell() {
    if (!editor) return;
    editor.setCurrentTool("select");
    createCodeCell(editor);
  }

  const voiceLabel =
    voice.status === "connecting"
      ? "Connecting voice"
      : isLive
        ? "Pause microphone"
        : voice.isMuted
          ? "Resume microphone"
          : "Start voice conversation";

  const handleDropOnCanvas = useCallback(({
    event,
    point,
  }: {
    event: React.DragEvent<Element>;
    point: { x: number; y: number };
  }) => {
    const activeEditor = activeEditorRef.current;
    if (!activeEditor) return false;
    const files = [...event.dataTransfer.files];
    const pdfs = files.filter(
      (file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"),
    );
    if (!pdfs.length) return false;

    const otherFiles = files.filter((file) => !pdfs.includes(file));
    if (otherFiles.length) {
      void activeEditor.putExternalContent({ type: "files", files: otherFiles, point });
    }

    // Index dropped PDFs into the course knowledge base so answers can cite them.
    void uploadCourseFiles(pdfs)
      .then((results) => {
        setLibraryVersion((version) => version + 1);
        const failed = results.filter((result) => !["indexed", "skipped"].includes(result.status));
        if (failed.length) {
          setPdfNotice(`Course index: ${failed.map((result) => `${result.filename} ${result.reason ?? result.status}`).join(", ")}`);
        }
      })
      .catch((error) => {
        setPdfNotice(`Shown on the board, but not added to course knowledge: ${error instanceof Error ? error.message : "unknown error"}`);
      });

    pdfs.forEach((file, index) => {
      setPdfNotice(`Opening ${file.name} locally…`);
      void importPdfToBoard(
        activeEditor,
        file,
        { x: point.x + index * 48, y: point.y + index * 48 },
        () => setPdfNotice(null),
      ).catch((error) => {
        setPdfNotice(error instanceof Error ? error.message : `Could not open ${file.name}.`);
      });
    });
    return true;
  }, []);

  const tldrawOptions = useMemo(
    () => ({ experimental__onDropOnCanvas: handleDropOnCanvas }),
    [handleDropOnCanvas],
  );

  const handleEditorMount = useCallback(
    (nextEditor: Editor) => {
      const sessionId = localSessions.activeSessionId;
      if (!sessionId) return;
      nextEditor.updateInstanceState({ isGridMode: false });
      nextEditor.setColorMode("light");
      activeEditorRef.current = nextEditor;
      setMountedEditor({ sessionId, editor: nextEditor });
    },
    [localSessions.activeSessionId],
  );

  return (
    <main className="professor-workspace">
      <div className="professor-canvas" aria-label="Shared whiteboard">
        {localSessions.activeSessionId ? (
          <Tldraw
            key={localSessions.activeSessionId}
            hideUi
            options={tldrawOptions}
            persistenceKey={`trace-session-${localSessions.activeSessionId}`}
            shapeUtils={SHAPE_UTILS}
            onMount={handleEditorMount}
            licenseKey={TLDRAW_LICENSE_KEY}
          />
        ) : null}
      </div>

      <button
        type="button"
        className="trace-wordmark"
        aria-label="Open local sessions"
        title="Local sessions"
        onClick={() => setSessionsOpen(true)}
      >
        Sessions
      </button>

      {showWelcome ? (
        <section className="welcome-card" aria-labelledby="welcome-title">
          <p className="welcome-eyebrow">Live · voice-first learning</p>
          <h1 id="welcome-title">Think out loud.<br />Athenix works beside you.</h1>
          <p>
            Speak naturally while you draw, drop in a PDF or write code. Your professor sees the same board and checks
            course facts against your material, with citations.
          </p>
          <ul className="welcome-prompts" aria-label="Things to try">
            <li>Explain how the heart pumps blood while I sketch it.</li>
            <li>Quiz me from this PDF without giving away the answer.</li>
            <li>Let&apos;s trace this code together and test my prediction.</li>
            <li>Check my working on this problem, step by step.</li>
          </ul>
          <button
            type="button"
            className="welcome-action"
            onClick={() => void startFromWelcome()}
            disabled={voice.status === "connecting"}
          >
            <Mic size={16} aria-hidden="true" />
            Start a conversation
          </button>
          <small className="welcome-footnote">Whiteboards stay in this browser. Course files are indexed by the Athenix backend.</small>
        </section>
      ) : null}

      {sessionsOpen ? (
        <aside className="session-sheet" aria-label="Local tutoring sessions">
          <header className="session-sheet-header">
            <div>
              <strong>Sessions</strong>
              <span>Stored on this machine</span>
            </div>
            <div className="session-sheet-actions">
              <button
                type="button"
                aria-label="New session"
                title="New session"
                onClick={() => void localSessions.createSession()}
              >
                <Plus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Close sessions"
                title="Close"
                onClick={() => setSessionsOpen(false)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          {activeSession ? (
            <label className="session-title-editor">
              <span>Current</span>
              <input
                key={`${activeSession.id}-${activeSession.title}`}
                defaultValue={activeSession.title}
                maxLength={120}
                onBlur={(event) =>
                  void localSessions.renameSession(activeSession.id, event.currentTarget.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") event.currentTarget.blur();
                }}
              />
            </label>
          ) : null}

          <div className="session-list">
            {localSessions.sessions.map((session) => (
              <div
                className={`session-row ${session.id === localSessions.activeSessionId ? "session-row-active" : ""}`}
                key={session.id}
              >
                <button
                  type="button"
                  className="session-row-open"
                  onClick={() => {
                    localSessions.openSession(session.id);
                    setSessionsOpen(false);
                  }}
                >
                  <span>{session.title}</span>
                  <small>
                    {session.transcriptCount
                      ? `${session.transcriptCount} conversation turns`
                      : "Blank conversation"}
                  </small>
                </button>
                <button
                  type="button"
                  className="session-row-delete"
                  aria-label={`Delete ${session.title}`}
                  title="Delete session"
                  onClick={() => void localSessions.deleteSession(session.id)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </aside>
      ) : null}

      <button
        type="button"
        className={`course-toggle ${courseOpen ? "course-toggle-active" : ""}`}
        aria-label="Course knowledge"
        aria-expanded={courseOpen}
        title="Course knowledge: grounded Q&A, quiz and library"
        onClick={() => setCourseOpen((value) => !value)}
      >
        <BookOpen size={16} strokeWidth={1.9} aria-hidden="true" />
        <span>Course</span>
      </button>

      <CoursePanel
        editor={editor}
        open={courseOpen}
        onClose={() => setCourseOpen(false)}
        libraryVersion={libraryVersion}
      />

      <div className="board-tool-rail" role="toolbar" aria-label="Whiteboard tools">
        {RAIL_TOOLS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={label}
            aria-pressed={activeTool === id}
            title={label}
            className={`minimal-tool-button ${activeTool === id ? "minimal-tool-button-active" : ""}`}
            onClick={() => selectTool(id)}
          >
            <Icon size={18} strokeWidth={1.9} />
          </button>
        ))}
        <span className="minimal-tool-divider" aria-hidden="true" />
        <button
          type="button"
          aria-label="Add code cell"
          title="Add code cell"
          className="minimal-tool-button"
          onClick={addCodeCell}
        >
          <Code2 size={18} strokeWidth={1.9} />
        </button>
      </div>

      {activeTool === "pen" || activeTool === "shapes" || activeTool === "text" ? (
        <div className="board-tool-options" role="group" aria-label={`${activeTool === "pen" ? "Pen" : activeTool === "shapes" ? "Shape" : "Text"} options`}>
          {activeTool === "pen" ? (
            <div className="tool-option-row">
              {PENS.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className={`tool-chip ${toolId === id ? "tool-chip-on" : ""}`} aria-pressed={toolId === id} aria-label={label} title={label} onClick={() => pickPen(id)}>
                  <Icon size={17} strokeWidth={1.9} />
                </button>
              ))}
            </div>
          ) : null}
          {activeTool === "shapes" ? (
            <div className="tool-option-row tool-option-grid">
              {SHAPE_KINDS.map(({ id, label, icon: Icon }) => (
                <button key={id} type="button" className={`tool-chip ${shapeKind === id ? "tool-chip-on" : ""}`} aria-pressed={shapeKind === id} aria-label={label} title={label} onClick={() => pickShape(id)}>
                  <Icon size={17} strokeWidth={1.9} />
                </button>
              ))}
            </div>
          ) : null}
          {toolId === "laser" ? null : (
            <>
              <div className="tool-option-row" aria-label="Thickness">
                {INK_SIZES.map(({ id, label, dot }) => (
                  <button key={id} type="button" className={`tool-chip ${inkSize === id ? "tool-chip-on" : ""}`} aria-pressed={inkSize === id} aria-label={label} title={label} onClick={() => pickSize(id)}>
                    <i style={{ width: dot, height: dot }} />
                  </button>
                ))}
              </div>
              <div className="tool-option-row tool-swatches" aria-label="Colour">
                {INK_COLORS.map(({ id, label, swatch }) => (
                  <button key={id} type="button" className={`tool-swatch ${inkColor === id ? "tool-swatch-on" : ""}`} aria-pressed={inkColor === id} aria-label={label} title={label} style={{ "--swatch": swatch } as React.CSSProperties} onClick={() => pickColor(id)} />
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}

      <div className="board-history-rail" role="group" aria-label="Whiteboard history">
        <button
          type="button"
          aria-label="Undo"
          title="Undo"
          className="minimal-tool-button"
          onClick={() => editor?.undo()}
        >
          <Undo2 size={17} strokeWidth={1.9} />
        </button>
        <button
          type="button"
          aria-label="Redo"
          title="Redo"
          className="minimal-tool-button"
          onClick={() => editor?.redo()}
        >
          <Redo2 size={17} strokeWidth={1.9} />
        </button>
      </div>

      {voice.error ? <div className="voice-error" role="alert">{voice.error}</div> : null}
      {!voice.error && pdfNotice ? <div className="voice-error document-notice" role="status">{pdfNotice}</div> : null}

      <button
        type="button"
        className={`professor-mic ${isLive ? "professor-mic-live" : ""} ${voice.isSpeaking ? "professor-mic-speaking" : ""} ${voice.status === "error" ? "professor-mic-error" : ""}`}
        aria-label={voiceLabel}
        aria-busy={voice.status === "connecting"}
        title={voiceLabel}
        disabled={voice.status === "connecting"}
        onClick={() => {
          dismissWelcome();
          void voice.toggleVoice();
        }}
      >
        <span className="professor-mic-ring" aria-hidden="true" />
        <span className="professor-mic-bars" aria-hidden="true"><i /><i /><i /></span>
        {voice.status === "connecting" ? (
          <LoaderCircle className="spin" size={21} strokeWidth={1.9} />
        ) : voice.isMuted ? (
          <MicOff size={21} strokeWidth={1.9} />
        ) : (
          <Mic size={21} strokeWidth={1.9} />
        )}
        <span className="professor-mic-label">
          {voice.status === "connecting" ? "Connecting"
            : voice.status === "error" ? "Try again"
            : voice.isSpeaking ? "Speaking"
            : isLive ? "Listening"
            : voice.isMuted ? "Muted"
            : "Start talking"}
        </span>
      </button>
    </main>
  );
}
