import * as vscode from "vscode";
import { getConfig } from "./extension";

/**
 * Implements a "reading ruler" — highlights the current line and dims all
 * surrounding code to help users track their position in the file.
 *
 * Design rationale: Many neurodiverse users (particularly those with ADHD
 * or tracking difficulties) lose their place in dense code. A simple
 * "highlight current line" isn't enough — dimming the surrounding context
 * creates a strong visual anchor. The dim opacity and context window are
 * configurable because sensitivity to contrast varies significantly between
 * individuals.
 *
 * We use decoration types rather than modifying the theme so this works
 * with any color theme the user has selected.
 */
export class ReadingRulerManager {
  private context: vscode.ExtensionContext;
  private _isEnabled = false;
  private dimDecorationType: vscode.TextEditorDecorationType | undefined;
  private highlightDecorationType: vscode.TextEditorDecorationType | undefined;
  private disposables: vscode.Disposable[] = [];

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  get isEnabled(): boolean {
    return this._isEnabled;
  }

  toggle(): void {
    if (this._isEnabled) {
      this.disable();
    } else {
      this.enable();
    }
  }

  enable(): void {
    this._isEnabled = true;
    this.context.globalState.update("focusflow.readingRulerActive", true);
    this.createDecorations();
    this.registerListeners();
    this.applyToActiveEditor();

    vscode.window.showInformationMessage(
      "FocusFlow: Reading Ruler ON"
    );
  }

  disable(): void {
    this._isEnabled = false;
    this.context.globalState.update("focusflow.readingRulerActive", false);
    this.clearDecorations();
    this.disposeListeners();

    vscode.window.showInformationMessage(
      "FocusFlow: Reading Ruler OFF"
    );
  }

  onConfigChange(): void {
    if (this._isEnabled) {
      // Recreate decorations with new settings
      this.clearDecorations();
      this.createDecorations();
      this.applyToActiveEditor();
    }
  }

  private createDecorations(): void {
    const config = getConfig();
    const dimOpacity = config.get<number>("readingRuler.dimOpacity", 0.4);
    const highlightColor = config.get<string>(
      "readingRuler.highlightColor",
      "rgba(255, 220, 100, 0.12)"
    );

    this.dimDecorationType = vscode.window.createTextEditorDecorationType({
      opacity: dimOpacity.toString(),
    });

    this.highlightDecorationType =
      vscode.window.createTextEditorDecorationType({
        backgroundColor: highlightColor,
        isWholeLine: true,
        // Subtle left border acts as a visual anchor / ruler line
        borderWidth: "0 0 0 3px",
        borderStyle: "solid",
        borderColor: "rgba(255, 220, 100, 0.5)",
      });
  }

  private registerListeners(): void {
    this.disposables.push(
      vscode.window.onDidChangeTextEditorSelection(() => {
        this.applyToActiveEditor();
      }),
      vscode.window.onDidChangeActiveTextEditor(() => {
        this.applyToActiveEditor();
      })
    );
  }

  private applyToActiveEditor(): void {
    const editor = vscode.window.activeTextEditor;
    if (!editor || !this._isEnabled) {
      return;
    }

    if (!this.dimDecorationType || !this.highlightDecorationType) {
      return;
    }

    const config = getConfig();
    const contextLines = config.get<number>("readingRuler.contextLines", 0);
    const cursorLine = editor.selection.active.line;
    const totalLines = editor.document.lineCount;

    // Calculate the "bright" range: cursor ± contextLines
    const brightStart = Math.max(0, cursorLine - contextLines);
    const brightEnd = Math.min(totalLines - 1, cursorLine + contextLines);

    // Highlight the current line (and context lines)
    const highlightRanges: vscode.DecorationOptions[] = [];
    for (let i = brightStart; i <= brightEnd; i++) {
      const line = editor.document.lineAt(i);
      highlightRanges.push({ range: line.range });
    }

    // Dim everything outside the bright range
    const dimRanges: vscode.DecorationOptions[] = [];

    if (brightStart > 0) {
      dimRanges.push({
        range: new vscode.Range(0, 0, brightStart - 1, Number.MAX_SAFE_INTEGER),
      });
    }

    if (brightEnd < totalLines - 1) {
      dimRanges.push({
        range: new vscode.Range(
          brightEnd + 1,
          0,
          totalLines - 1,
          Number.MAX_SAFE_INTEGER
        ),
      });
    }

    editor.setDecorations(this.highlightDecorationType, highlightRanges);
    editor.setDecorations(this.dimDecorationType, dimRanges);
  }

  private clearDecorations(): void {
    const editor = vscode.window.activeTextEditor;
    if (editor) {
      if (this.dimDecorationType) {
        editor.setDecorations(this.dimDecorationType, []);
      }
      if (this.highlightDecorationType) {
        editor.setDecorations(this.highlightDecorationType, []);
      }
    }

    this.dimDecorationType?.dispose();
    this.highlightDecorationType?.dispose();
    this.dimDecorationType = undefined;
    this.highlightDecorationType = undefined;
  }

  private disposeListeners(): void {
    this.disposables.forEach((d) => d.dispose());
    this.disposables = [];
  }

  dispose(): void {
    this.clearDecorations();
    this.disposeListeners();
  }
}
