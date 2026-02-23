import * as vscode from "vscode";
import { FocusModeManager } from "./focusMode";
import { ReadingRulerManager } from "./readingRuler";
import { BreakReminderManager } from "./breakReminder";
import { FontManager } from "./fontManager";
import { StatusBarManager } from "./statusBar";

let focusMode: FocusModeManager;
let readingRuler: ReadingRulerManager;
let breakReminder: BreakReminderManager;
let fontManager: FontManager;
let statusBar: StatusBarManager;

export function activate(context: vscode.ExtensionContext): void {
  console.log("FocusFlow: Activating extension");

  // Initialize all managers
  focusMode = new FocusModeManager(context);
  readingRuler = new ReadingRulerManager(context);
  breakReminder = new BreakReminderManager(context);
  fontManager = new FontManager(context);
  statusBar = new StatusBarManager(context, focusMode, readingRuler);

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand("focusflow.toggleFocusMode", () => {
      focusMode.toggle();
      statusBar.update();
    }),

    vscode.commands.registerCommand("focusflow.toggleReadingRuler", () => {
      readingRuler.toggle();
      statusBar.update();
    }),

    vscode.commands.registerCommand("focusflow.startBreakTimer", () => {
      breakReminder.start();
    }),

    vscode.commands.registerCommand("focusflow.stopBreakTimer", () => {
      breakReminder.stop();
    }),

    vscode.commands.registerCommand("focusflow.resetAllSettings", async () => {
      const confirm = await vscode.window.showWarningMessage(
        "Reset all FocusFlow settings to defaults?",
        { modal: true },
        "Reset"
      );
      if (confirm === "Reset") {
        await resetAllSettings();
        vscode.window.showInformationMessage(
          "FocusFlow: All settings reset to defaults."
        );
      }
    })
  );

  // Listen for configuration changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("focusflow.readingRuler")) {
        readingRuler.onConfigChange();
      }
      if (e.affectsConfiguration("focusflow.breakReminder")) {
        breakReminder.onConfigChange();
      }
      if (e.affectsConfiguration("focusflow.font")) {
        fontManager.onConfigChange();
      }
    })
  );

  // Apply persisted state on startup
  if (context.globalState.get<boolean>("focusflow.readingRulerActive")) {
    readingRuler.enable();
  }

  if (getConfig().get<boolean>("breakReminder.enabled")) {
    breakReminder.start();
  }

  fontManager.applyFontSettings();
  statusBar.update();

  console.log("FocusFlow: Activation complete");
}

export function deactivate(): void {
  focusMode?.deactivate();
  readingRuler?.dispose();
  breakReminder?.stop();
  statusBar?.dispose();
}

async function resetAllSettings(): Promise<void> {
  const config = vscode.workspace.getConfiguration("focusflow");
  const properties = [
    "focusMode.hideExplorer",
    "focusMode.hideTerminal",
    "focusMode.hideStatusBar",
    "focusMode.hideActivityBar",
    "focusMode.hideMinimap",
    "focusMode.hideBreadcrumbs",
    "readingRuler.enabled",
    "readingRuler.dimOpacity",
    "readingRuler.highlightColor",
    "readingRuler.contextLines",
    "breakReminder.enabled",
    "breakReminder.intervalMinutes",
    "breakReminder.breakDurationMinutes",
    "breakReminder.message",
    "breakReminder.sound",
    "font.useOpenDyslexic",
    "font.increasedLineHeight",
    "font.increasedLetterSpacing",
  ];

  for (const prop of properties) {
    await config.update(prop, undefined, vscode.ConfigurationTarget.Global);
  }

  // Disable active features
  if (focusMode.isActive) {
    focusMode.toggle();
  }
  readingRuler.disable();
  breakReminder.stop();
}

export function getConfig(): vscode.WorkspaceConfiguration {
  return vscode.workspace.getConfiguration("focusflow");
}
