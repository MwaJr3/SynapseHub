import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import App from "../App"

/**
 * Regression: reloading a page used to render the routes before the session
 * check (/api/me) finished, so a signed-in user was redirected to /login.
 * The app must hold on a loading state, then stay on the page it was on.
 */

const PATH = "/"
const user = { email: "a@example.test", role: "analyst", mfa_enabled: false }
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}

let resolveMe: (r: Response) => void

beforeEach(() => {
  const g = globalThis as Record<string, unknown>
  g.IntersectionObserver ??= NoopObserver
  g.ResizeObserver ??= NoopObserver
  window.matchMedia ??= ((q: string) => ({
    matches: false, media: q, onchange: null,
    addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
  window.history.pushState({}, "", PATH)
  vi.stubGlobal("fetch", vi.fn((input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes("/api/me")) return new Promise<Response>((r) => { resolveMe = r })
    return new Promise<Response>(() => {}) // every other request stays pending
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("session gate on reload", () => {
  it("shows a loading state and does not redirect while the session is being checked", () => {
    render(<App />)
    expect(screen.getByRole("status")).toHaveTextContent(/loading your session/i)
    expect(window.location.pathname).toBe(PATH)
    expect(screen.queryByRole("heading", { name: /sign in/i })).toBeNull()
  })

  it("stays on the requested page once the session is confirmed", async () => {
    render(<App />)
    resolveMe(json(user))
    await waitFor(() => expect(screen.queryByText(/loading your session/i)).toBeNull())
    expect(window.location.pathname).toBe(PATH)
    expect(screen.queryByRole("heading", { name: /sign in/i })).toBeNull()
  })

  it("sends a signed-out visitor to /login", async () => {
    render(<App />)
    resolveMe(json({ error: "unauthorised" }, 401))
    expect(await screen.findByRole("heading", { name: /sign in/i })).toBeInTheDocument()
    expect(window.location.pathname).toBe("/login")
  })
})
