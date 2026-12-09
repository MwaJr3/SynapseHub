import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"

vi.mock("../lib/api", async (orig) => {
  const mod = await orig<typeof import("../lib/api")>()
  return { ...mod, api: { ...mod.api, incidents: vi.fn().mockResolvedValue({ incidents: [] }) } }
})
import { api } from "../lib/api"
import BoardPage from "../pages/BoardPage"

beforeEach(() => {
  vi.mocked(api.incidents).mockClear()
  window.history.replaceState(null, "", "/")
  class RO { observe() {} unobserve() {} disconnect() {} }
  vi.stubGlobal("ResizeObserver", RO)
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
  vi.stubGlobal("IntersectionObserver", RO)         // jsdom lacks it; motion's useInView needs it
})

describe("status filter tabs", () => {
  it("exposes tab semantics and filters by the clicked status", async () => {
    render(<MemoryRouter><BoardPage /></MemoryRouter>)
    expect(screen.getByRole("tablist")).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "all" })).toHaveAttribute("aria-selected", "true")
    await waitFor(() => expect(api.incidents).toHaveBeenCalledWith(""))
    await new Promise((r) => setTimeout(r, 900))      // tabs ignore clicks while their enter animation runs
    fireEvent.click(screen.getByRole("tab", { name: "triaged" }))
    await waitFor(() => expect(api.incidents).toHaveBeenLastCalledWith("triaged"))
    expect(screen.getByRole("tab", { name: "triaged" })).toHaveAttribute("aria-selected", "true")
    expect(screen.getByRole("tab", { name: "all" })).toHaveAttribute("aria-selected", "false")
  })

  it("starts on the status given in the URL", async () => {
    window.history.replaceState(null, "", "/?status=resolved")
    render(<MemoryRouter><BoardPage /></MemoryRouter>)
    expect(screen.getByRole("tab", { name: "resolved" })).toHaveAttribute("aria-selected", "true")
    await waitFor(() => expect(api.incidents).toHaveBeenCalledWith("resolved"))
  })
})
