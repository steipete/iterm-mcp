// @ts-nocheck
import { beforeEach, describe, expect, jest, test } from '@jest/globals';
import SendKeys from '../../src/SendKeys.js';

class MockSendKeys extends SendKeys {
  executeAppleScript = jest.fn();
}

describe('SendKeys', () => {
  let sender: MockSendKeys;

  beforeEach(() => {
    sender = new MockSendKeys();
  });

  test('writes literal text without appending a newline', async () => {
    await sender.send('abc');

    expect(sender.executeAppleScript).toHaveBeenCalledWith(
      expect.stringContaining('write text ("a" & "b" & "c") newline false')
    );
  });

  test('preserves quotes, backslashes, Unicode, and control characters', async () => {
    await sender.send('"\\🚀\t\n');

    expect(sender.executeAppleScript).toHaveBeenCalledWith(
      expect.stringContaining('"\\\"" & "\\\\" & "🚀" & (ASCII character 9) & (ASCII character 10)')
    );
  });

  test('does nothing for empty text', async () => {
    await sender.send('');

    expect(sender.executeAppleScript).not.toHaveBeenCalled();
  });
});
