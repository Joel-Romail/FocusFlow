import * as vscode from "vscode";
import { getConfig } from "./extension";

/**
 * Manages Focus Mode — hides/shows VS Code UI panels to reduce visual clutter.
 *
 * Design decision: Rather than using Zen Mode (which has its own opinionated
 * behavior), we selectively control individual UI elements so users retain
 * fine-grained control over what stays visible. This matters for neurodiverse
 * users who may need the terminal visible but not the explorer, for example.
 */
export class FocusModeManager {
  private _isActive = false;
  private context: vscode.ExtensionContext;
  private savedState: Record<string, unknown> = {};

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    // Restore persisted focus mode state
    this._isActive = context.globalState.get<boolean>(
      "focusflow.focusModeActive",
      false
    );
  }

  get isActive(): boolean {
    return this._isActive;
  }

  async toggle(): Promise<void> {
    if (this._isActive) {
      await this.disable();
    } else {
      await this.enable();
    }
  }

  async enable(): Promise<void> {
    const config = getConfig();

    // Save current state so we can restore it later
    const workbenchConfig = vscode.workspace.getConfiguration("workbench");
    const editorConfig = vscode.workspace.getConfiguration("editor");

    this.savedState = {
      "workbench.statusBar.visible": workbenchConfig.get("statusBar.visible"),
      "workbench.activityBar.visible": workbenchConfig.get(
        "activityBar.visible"
      ),
      "editor.minimap.enabled": editorConfig.get("minimap.enabled"),
      "breadcrumbs.enabled": vscode.workspace
        .getConfiguration("breadcrumbs")
        .get("enabled"),
    };

    await this.context.globalState.update(
      "focusflow.savedState",
      this.savedState
    );

    // Apply focus mode settings
    if (config.get<boolean>("focusMode.hideExplorer")) {
      await vscode.commands.executeCommand(
        "workbench.action.closeSidebar"
      );
    }

    if (config.get<boolean>("focusMode.hideTerminal")) {
      await vscode.commands.executeCommand("workbench.action.closePanel");
    }

    if (config.get<boolean>("focusMode.hideStatusBar")) {
      await workbenchConfig.update(
        "statusBar.visible",
        false,
        vscode.ConfigurationTarget.Global
      );
    }

    if (config.get<boolean>("focusMode.hideActivityBar")) {
      await workbenchConfig.update(
        "activityBar.visible",
        false,
        vscode.ConfigurationTarget.Global
      );
    }

    if (config.get<boolean>("focusMode.hideMinimap")) {
      await editorConfig.update(
        "minimap.enabled",
        false,
        vscode.ConfigurationTarget.Global
      );
    }

    if (config.get<boolean>("focusMode.hideBreadcrumbs")) {
      await vscode.workspace
        .getConfiguration("breadcrumbs")
        .update("enabled", false, vscode.ConfigurationTarget.Global);
    }

    this._isActive = true;
    await this.context.globalState.update("focusflow.focusModeActive", true);

    vscode.window.showInformationMessage(
      "$(eye-closed) FocusFlow: Focus Mode ON — distractions hidden"
    );
  }

  async disable(): Promise<void> {
    // Restore saved state
    const saved =
      this.savedState ??
      this.context.globalState.get<Record<string, unknown>>(
        "focusflow.savedState",
        {}
      );

    const workbenchConfig = vscode.workspace.getConfiguration("workbench");
    const editorConfig = vscode.workspace.getConfiguration("editor");

    if ("workbench.statusBar.visible" in saved) {
      await workbenchConfig.update(
        "statusBar.visible",
        saved["workbench.statusBar.visible"] ?? true,
        vscode.ConfigurationTarget.Global
      );
    }

    if ("workbench.activityBar.visible" in saved) {
      await workbenchConfig.update(
        "activityBar.visible",
        saved["workbench.activityBar.visible"] ?? true,
        vscode.ConfigurationTarget.Global
      );
    }

    if ("editor.minimap.enabled" in saved) {
      await editorConfig.update(
        "minimap.enabled",
        saved["editor.minimap.enabled"] ?? true,
        vscode.ConfigurationTarget.Global
      );
    }

    if ("breadcrumbs.enabled" in saved) {
      await vscode.workspace
        .getConfiguration("breadcrumbs")
        .update(
          "enabled",
          saved["breadcrumbs.enabled"] ?? true,
          vscode.ConfigurationTarget.Global
        );
    }

    this._isActive = false;
    await this.context.globalState.update("focusflow.focusModeActive", false);

    vscode.window.showInformationMessage(
      "$(eye) FocusFlow: Focus Mode OFF — UI restored"
    );
  }

  deactivate(): void {
    // If focus mode was active when the extension deactivates,
    // the state is already persisted via globalState — it will
    // be restored on next activation.
  }
}
