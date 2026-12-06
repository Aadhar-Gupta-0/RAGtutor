const PYODIDE_VERSION = "0.28.3";
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise;

function getPyodide() {
  if (!pyodidePromise) {
    importScripts(`${PYODIDE_BASE_URL}pyodide.js`);
    pyodidePromise = self.loadPyodide({ indexURL: PYODIDE_BASE_URL });
  }
  return pyodidePromise;
}

// A worker has no window to open a plot in. Draw to memory instead, and after the
// code has run hand every figure back as a PNG so it can be placed on the whiteboard.
const PLOT_SETUP = `
import matplotlib, warnings
matplotlib.use("AGG")
# plt.show() has nothing to open here; the figure is collected after the run instead.
warnings.filterwarnings("ignore", message=".*non-interactive.*")
`;
const PLOT_COLLECT = `
import base64, io
import matplotlib.pyplot as _plt
_figures = []
for _number in _plt.get_fignums():
    _buffer = io.BytesIO()
    _plt.figure(_number).savefig(_buffer, format="png", dpi=110, bbox_inches="tight")
    _figures.append("data:image/png;base64," + base64.b64encode(_buffer.getvalue()).decode())
_plt.close("all")
_figures
`;

/** The learner's part of the Python traceback: no JavaScript frames, no interpreter internals. */
function pythonError(error) {
  const message = error && error.message ? String(error.message) : String(error);
  const start = message.indexOf("Traceback");
  if (start < 0) return message.trim();
  const lines = message.slice(start).trim().split("\n");
  const own = lines.findIndex((line) => line.includes('File "<exec>"'));
  return own > 0 ? [lines[0], ...lines.slice(own)].join("\n") : lines.join("\n");
}

self.onmessage = async (event) => {
  const lines = [];
  const code = event.data.code;
  const plots = /\bmatplotlib\b/.test(code);

  try {
    const pyodide = await getPyodide();
    await pyodide.loadPackagesFromImports(code);
    // Start collecting output only now, so package download messages are not shown as output.
    pyodide.setStdout({ batched: (line) => lines.push(line) });
    pyodide.setStderr({ batched: (line) => lines.push(line) });
    if (plots) await pyodide.runPythonAsync(PLOT_SETUP);

    const result = await pyodide.runPythonAsync(code);
    if (result !== undefined && result !== null && String(result) !== "None") {
      lines.push(String(result));
    }
    if (result && typeof result.destroy === "function") result.destroy();

    let images = [];
    if (plots) {
      const figures = await pyodide.runPythonAsync(PLOT_COLLECT);
      images = figures.toJs();
      figures.destroy();
    }

    self.postMessage({ output: lines.join("\n"), error: null, images });
  } catch (error) {
    self.postMessage({ output: lines.join("\n"), error: pythonError(error), images: [] });
  }
};
