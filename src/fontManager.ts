import * as vscode from "vscode";
import { getConfig } from "./extension";

/**
 * Manages font and typography settings for improved readability.
 *
 * Design rationale:
 * - OpenDyslexic is a typeface specifically designed to mitigate some visual
 *   distortions experienced by dyslexic readers. The heavier bottom weighting
 *   of letters helps prevent visual "flipping" and "swapping."
 * - Increased line height reduces the chance of line-skipping during reading.
 * - Increased letter spacing improves character distinction, which benefits
 *   users with dyslexia and also helps with general code readability.
 *
 * Important: We prepend OpenDyslexic to the existing font family rather than
 * replacing it entirely, so the user's fallback fonts still apply. We also
 * save the original font settings so they can be restored cleanly.
 */
export class FontManager {
  private context: vscode.ExtensionContext;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
  }

  async applyFontSettings(): Promise<void> {
    const config = getConfig();
    const editorConfig = vscode.workspace.getConfiguration("editor");

    // Save originals on first run only
    if (!this.context.globalState.get("focusflow.originalFont")) {
      await this.context.globalState.update("focusflow.originalFont", {
        fontFamily: editorConfig.get("fontFamily"),
        lineHeight: editorConfig.get("lineHeight"),
        letterSpacing: editorConfig.get("letterSpacing"),
      });
    }

    // OpenDyslexic font
    if (config.get<boolean>("font.useOpenDyslexic")) {
      const currentFamily = editorConfig.get<string>("fontFamily", "");
      if (!currentFamily.includes("OpenDyslexic")) {
        await editorConfig.update(
          "fontFamily",
          `'OpenDyslexicMono', 'OpenDyslexic', ${currentFamily}`,
          vscode.ConfigurationTarget.Global
        );
      }
    }

    // Increased line height
    if (config.get<boolean>("font.increasedLineHeight")) {
      await editorConfig.update(
        "lineHeight",
        1.8,
        vscode.ConfigurationTarget.Global
      );
    }

    // Increased letter spacing
    if (config.get<boolean>("font.increasedLetterSpacing")) {
      await editorConfig.update(
        "letterSpacing",
        0.5,
        vscode.ConfigurationTarget.Global
      );
    }
  }

  async onConfigChange(): Promise<void> {
    const config = getConfig();
    const editorConfig = vscode.workspace.getConfiguration("editor");
    const original = this.context.globalState.get<Record<string, unknown>>(
      "focusflow.originalFont",
      {}
    );

    // Handle OpenDyslexic toggle
    const useOpenDyslexic = config.get<boolean>("font.useOpenDyslexic");
    const currentFamily = editorConfig.get<string>("fontFamily", "");

    if (useOpenDyslexic && !currentFamily.includes("OpenDyslexic")) {
      await editorConfig.update(
        "fontFamily",
        `'OpenDyslexicMono', 'OpenDyslexic', ${currentFamily}`,
        vscode.ConfigurationTarget.Global
      );
    } else if (!useOpenDyslexic && currentFamily.includes("OpenDyslexic")) {
      // Restore original font family
      const cleaned = currentFamily
        .replace(/'OpenDyslexicMono',?\s*/g, "")
        .replace(/'OpenDyslexic',?\s*/g, "")
        .trim();
      await editorConfig.update(
        "fontFamily",
        cleaned || (original["fontFamily"] as string) || "Consolas, 'Courier New', monospace",
        vscode.ConfigurationTarget.Global
      );
    }

    // Handle line height toggle
    if (config.get<boolean>("font.increasedLineHeight")) {
      await editorConfig.update(
        "lineHeight",
        1.8,
        vscode.ConfigurationTarget.Global
      );
    } else {
      await editorConfig.update(
        "lineHeight",
        (original["lineHeight"] as number) ?? 0,
        vscode.ConfigurationTarget.Global
      );
    }

    // Handle letter spacing toggle
    if (config.get<boolean>("font.increasedLetterSpacing")) {
      await editorConfig.update(
        "letterSpacing",
        0.5,
        vscode.ConfigurationTarget.Global
      );
    } else {
      await editorConfig.update(
        "letterSpacing",
        (original["letterSpacing"] as number) ?? 0,
        vscode.ConfigurationTarget.Global
      );
    }
  }
}
