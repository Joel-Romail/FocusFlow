import * as vscode from "vscode";
import { getConfig } from "./extension";

/**
 * Manages periodic break reminders during coding sessions.
 *
 * Design rationale: Hyperfocus is a common ADHD trait — users can code for
 * hours without noticing time passing, leading to fatigue, eye strain, and
 * reduced effectiveness. This timer provides gentle, non-blocking reminders.
 *
 * Key decisions:
 * - Uses information messages (not modal dialogs) to avoid interrupting flow
 *   state harshly. A modal popup would be jarring and counterproductive.
 * - The "Snooze" option acknowledges that sometimes you're genuinely in a
 *   productive zone and shouldn't be forced to stop.
 * - Default 25 minutes aligns with the Pomodoro technique, which has evidence
 *   supporting its effectiveness for attention management.
 * - The timer resets on each reminder, not on user activity, to keep the
 *   implementation predictable and the behavior transparent.
 */
export class BreakReminderManager {
  private timer: ReturnType<typeof setInterval> | undefined;
  private isRunning = false;
  private statusBarItem: vscode.StatusBarItem;
  private startTime: number = 0;

  constructor(context: vscode.ExtensionContext) {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      90
    );
    this.statusBarItem.command = "focusflow.stopBreakTimer";
    this.statusBarItem.tooltip = "FocusFlow: Click to stop break timer";
    context.subscriptions.push(this.statusBarItem);
  }

  start(): void {
    if (this.isRunning) {
      // Restart with potentially new settings
      this.clearTimer();
    }

    const config = getConfig();
    if (!config.get<boolean>("breakReminder.enabled")) {
      return;
    }

    const intervalMinutes = config.get<number>(
      "breakReminder.intervalMinutes",
      25
    );
    const intervalMs = intervalMinutes * 60 * 1000;

    this.startTime = Date.now();
    this.isRunning = true;

    this.timer = setInterval(() => {
      this.showReminder();
      this.startTime = Date.now(); // Reset for next interval
    }, intervalMs);

    // Update status bar every 30 seconds to show remaining time
    this.updateStatusBar();
    const statusInterval = setInterval(() => {
      if (this.isRunning) {
        this.updateStatusBar();
      } else {
        clearInterval(statusInterval);
      }
    }, 30_000);

    this.statusBarItem.show();

    vscode.window.showInformationMessage(
      `FocusFlow: Break reminder set for every ${intervalMinutes} minutes.`
    );
  }

  stop(): void {
    this.clearTimer();
    this.isRunning = false;
    this.statusBarItem.hide();

    vscode.window.showInformationMessage(
      "FocusFlow: Break reminder stopped."
    );
  }

  onConfigChange(): void {
    if (this.isRunning) {
      // Restart timer with new settings
      this.start();
    }
  }

  private async showReminder(): Promise<void> {
    const config = getConfig();
    const breakDuration = config.get<number>(
      "breakReminder.breakDurationMinutes",
      5
    );
    const customMessage = config.get<string>("breakReminder.message", "");
    const playSound = config.get<boolean>("breakReminder.sound", false);

    const message =
      customMessage ||
      `You've been coding for a while. Consider a ${breakDuration}-minute break — stretch, hydrate, rest your eyes.`;

    if (playSound) {
      // VS Code doesn't have a direct sound API, but we can trigger
      // an accessible alert which some screen readers and systems will sound
      vscode.window.showInformationMessage(message);
    }

    const selection = await vscode.window.showInformationMessage(
      `☕ ${message}`,
      "Take a Break",
      "Snooze 5min",
      "Dismiss"
    );

    if (selection === "Take a Break") {
      await this.startBreakCountdown(breakDuration);
    } else if (selection === "Snooze 5min") {
      // Short snooze: show another reminder in 5 minutes
      this.clearTimer();
      this.timer = setTimeout(() => {
        this.showReminder();
        // Then restart the normal interval
        this.start();
      }, 5 * 60 * 1000) as unknown as ReturnType<typeof setInterval>;
      this.statusBarItem.text = "$(clock) Snoozed 5min";
    }
    // "Dismiss" → timer continues normally, next reminder at regular interval
  }

  private async startBreakCountdown(minutes: number): Promise<void> {
    this.statusBarItem.text = `$(clock) Break: ${minutes}:00 remaining`;

    let secondsLeft = minutes * 60;
    const countdown = setInterval(() => {
      secondsLeft--;
      const m = Math.floor(secondsLeft / 60);
      const s = secondsLeft % 60;
      this.statusBarItem.text = `$(clock) Break: ${m}:${s.toString().padStart(2, "0")} remaining`;

      if (secondsLeft <= 0) {
        clearInterval(countdown);
        vscode.window.showInformationMessage(
          "FocusFlow: Break's over — welcome back! 🎯"
        );
        this.start(); // Restart the normal cycle
      }
    }, 1000);
  }

  private updateStatusBar(): void {
    if (!this.isRunning) {
      return;
    }

    const config = getConfig();
    const intervalMinutes = config.get<number>(
      "breakReminder.intervalMinutes",
      25
    );
    const elapsedMs = Date.now() - this.startTime;
    const remainingMinutes = Math.max(
      0,
      Math.ceil((intervalMinutes * 60 * 1000 - elapsedMs) / 60000)
    );

    this.statusBarItem.text = `$(clock) Break in ${remainingMinutes}m`;
  }

  private clearTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }
}
