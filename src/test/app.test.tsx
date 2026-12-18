import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
  },
}));

import { AuthProvider } from "@/components/AuthProvider";
import { RequireAuth } from "@/components/RequireAuth";
import Landing from "@/pages/Landing";

describe("Flight Price Notifier", () => {
  it("shows the hero, three feature cards and the sign-in button on /", async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/"]}>
          <Landing />
        </MemoryRouter>
      </AuthProvider>,
    );
    expect(await screen.findByText("設定航線與目標價，機票降價就通知你")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Sign in / 登入" })).toHaveAttribute("href", "/signin");
    expect(screen.getByText("© 2026 Flight Price Notifier")).toBeInTheDocument();
  });

  it("redirects a signed-out visitor from /app to /signin", async () => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/app"]}>
          <Routes>
            <Route path="/signin" element={<p>sign-in page</p>} />
            <Route
              path="/app"
              element={
                <RequireAuth>
                  <p>secret</p>
                </RequireAuth>
              }
            />
          </Routes>
        </MemoryRouter>
      </AuthProvider>,
    );
    expect(await screen.findByText("sign-in page")).toBeInTheDocument();
    expect(screen.queryByText("secret")).not.toBeInTheDocument();
  });
});
