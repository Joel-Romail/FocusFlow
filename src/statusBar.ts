import * as vscode from "vscode";
import { FocusModeManager } from "./focusMode";
import { ReadingRulerManager } from "./readingRuler";

/**
 * Manages a persistent status bar item showing FocusFlow state at a glance.
 * Clicking it opens a quick-pick menu for toggling features.
 */
export class StatusBarManager {
  private item: vscode.StatusBarItem;
  private focusMode: FocusModeManager;
  private readingRuler: ReadingRulerManager;
  private disposables: vscode.Disposable[] = [];

  constructor(
    context: vscode.ExtensionContext,
    focusMode: FocusModeManager,
    readingRuler: ReadingRulerManager
  ) {
    this.focusMode = focusMode;
    this.readingRuler = readingRuler;

    this.item = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );
    context.subscriptions.push(this.item);

    // Register quick-pick command
    const quickPickCmd = vscode.commands.registerCommand(
      "focusflow.quickPick",
      () => this.showQuickPick()
    );
    context.subscriptions.push(quickPickCmd);
    this.item.command = "focusflow.quickPick";

    this.item.show();
  }

  update(): void {
    const parts: string[] = [];

    if (this.focusMode.isActive) {
      parts.push("$(eye-closed) Focus");
    }
    if (this.readingRuler.isEnabled) {
      parts.push("$(list-selection) Ruler");
    }

    if (parts.length > 0) {
      this.item.text = `$(zap) ${parts.join(" | ")}`;
      this.item.tooltip = "FocusFlow active — click to manage";
    } else {
      this.item.text = "$(zap) FocusFlow";
      this.item.tooltip = "FocusFlow — click to activate features";
    }
  }

  private async showQuickPick(): Promise<void> {
    const items: vscode.QuickPickItem[] = [
      {
        label: `${this.focusMode.isActive ? "$(check)" : "$(circle-outline)"} Focus Mode`,
        description: this.focusMode.isActive ? "Active" : "Inactive",
        detail: "Hide explorer, terminal, status bar to reduce distractions",
      },
      {
        label: `${this.readingRuler.isEnabled ? "$(check)" : "$(circle-outline)"} Reading Ruler`,
        description: this.readingRuler.isEnabled ? "Active" : "Inactive",
        detail: "Highlight current line and dim surrounding code",
      },
      {
        label: "$(gear) Open FocusFlow Settings",
        description: "",
        detail: "Configure all FocusFlow options",
      },
    ];

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: "FocusFlow: Choose a feature to toggle",
    });

    if (!selected) {
      return;
    }

    if (selected.label.includes("Focus Mode")) {
      await vscode.commands.executeCommand("focusflow.toggleFocusMode");
    } else if (selected.label.includes("Reading Ruler")) {
      await vscode.commands.executeCommand("focusflow.toggleReadingRuler");
    } else if (selected.label.includes("Settings")) {
      await vscode.commands.executeCommand(
        "workbench.action.openSettings",
        "focusflow"
      );
    }
  }

  dispose(): void {
    this.item.dispose();
    this.disposables.forEach((d) => d.dispose());
  }
}
