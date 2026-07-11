import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFilePromise = promisify(execFile);

export default class SendKeys {
  protected async executeAppleScript(script: string): Promise<void> {
    await execFilePromise("/usr/bin/osascript", ["-e", script]);
  }

  async send(text: string): Promise<void> {
    if (!text) return;

    const expression = Array.from(text, (character) => {
      const codePoint = character.codePointAt(0)!;
      if (codePoint < 32 || codePoint === 127) {
        return `(ASCII character ${codePoint})`;
      }

      const escaped = character.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      return `"${escaped}"`;
    }).join(" & ");

    const script = `tell application "iTerm2" to tell current session of current window to write text (${expression}) newline false`;
    await this.executeAppleScript(script);
  }
}
