import { describe, expect, it, vi } from "vitest";
import { worktreeName } from "../src/worker/worktree-name";

describe("new worktree naming", () => {
  it("preserves manual names and avoids inference without a request", async () => {
    const generate = vi.fn();
    expect(await worktreeName("  Test-Headless ", "other task", generate)).toBe("Test-Headless");
    expect(await worktreeName(" ", "  ", generate)).toBe("team-task");
    expect(generate).not.toHaveBeenCalled();
  });
  it("summarizes multiple lines once and excludes links, UUIDs and credentials", async () => {
    const generate = vi.fn(async (_: string) => "Headless-Browser-Miniapp-CI\n");
    const request = "浏览器 https://example.org/test\n小程序 token=secret123 01a2c9bc-7788-1234-1234-123456789abc";
    expect(await worktreeName(" ", request, generate)).toBe("headless-browser-miniapp-ci");
    expect(generate).toHaveBeenCalledExactlyOnceWith("浏览器 小程序");
  });
  it("bounds the request and leaves space for the Orca prefix", async () => {
    const generate = vi.fn(async (_: string) => "a".repeat(47) + "-more");
    const name = await worktreeName("", "测".repeat(3000), generate);
    expect(generate.mock.calls[0][0]).toHaveLength(2000);
    expect(name).toBe("a".repeat(47));
    expect(("tellok/" + name).length).toBeLessThanOrEqual(60);
  });
  it.each(["", "--bad", "main", "../foo", "fix\nother", "fix; echo", "x.lock"])("rejects unsafe or invalid output %j", async value => {
    expect(await worktreeName("", "Test API", async () => value)).toBe("task-test-api");
  });
  it("falls back locally when the runtime is unavailable", async () => {
    expect(await worktreeName("", "无头测试", async () => { throw Error("timeout"); })).toBe("team-task");
  });
});
