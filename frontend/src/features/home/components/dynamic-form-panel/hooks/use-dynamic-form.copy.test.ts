import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDynamicForm } from "./use-dynamic-form";

const event = {
  preventDefault: vi.fn(),
} as unknown as React.SyntheticEvent<HTMLFormElement>;

/** Covers the fallback used when the Clipboard API is missing or refuses to write, as on plain HTTP. */
describe("useDynamicForm copy fallback", () => {
  const writeText = vi.fn();
  const execCommand = vi.fn();

  const copyResult = async () => {
    const onSubmit = vi
      .fn()
      .mockResolvedValue({ resultUrl: "https://example.com/abc123" });
    const hook = renderHook(() => useDynamicForm({ onSubmit }));
    await act(() => hook.result.current.handleSubmit(event));
    await act(() => hook.result.current.handleCopy());
    return hook;
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    Object.assign(navigator, { clipboard: { writeText } });
    Object.defineProperty(globalThis, "isSecureContext", {
      value: true,
      configurable: true,
    });
    document.execCommand = execCommand;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("should use execCommand outside a secure context", async () => {
    Object.defineProperty(globalThis, "isSecureContext", {
      value: false,
      configurable: true,
    });

    const { result } = await copyResult();

    expect(writeText).not.toHaveBeenCalled();
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(result.current.copied).toBe(true);
    expect(document.querySelector("textarea")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.copied).toBe(false);
  });

  it("should fall back when the Clipboard API fails", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));

    const { result } = await copyResult();

    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(result.current.copied).toBe(true);
  });

  it("should stay not copied when both ways fail", async () => {
    writeText.mockRejectedValueOnce(new Error("denied"));
    execCommand.mockImplementationOnce(() => {
      throw new Error("unsupported");
    });

    const { result } = await copyResult();

    expect(result.current.copied).toBe(false);
  });
});
