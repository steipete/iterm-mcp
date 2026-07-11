import { spawn } from 'node:child_process';

export default class TtyOutputReader {
  static async call(linesOfOutput?: number) {
    const buffer = await this.retrieveBuffer();
    if (!linesOfOutput) {
      return buffer;
    }
    const lines = buffer.split('\n');
    return lines.slice(-linesOfOutput - 1).join('\n');
  }

  static async retrieveBuffer(): Promise<string> {
    const ascript = `tell application "iTerm2"
  tell front window
    tell current session of current tab
      set allContent to contents
      return allContent
    end tell
  end tell
end tell`;

    return new Promise((resolve, reject) => {
      const proc = spawn('osascript', []);
      let stdout = '';
      let stderr = '';

      proc.stdout.on('data', (data) => { stdout += data; });
      proc.stderr.on('data', (data) => { stderr += data; });

      proc.on('close', (code) => {
        if (code === 0) {
          resolve(stdout.trim());
        } else {
          reject(new Error(`osascript failed: ${stderr}`));
        }
      });

      proc.stdin.write(ascript);
      proc.stdin.end();
    });
  }
}