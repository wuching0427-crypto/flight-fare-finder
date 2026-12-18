import { BrowserRouter, Link, Route, Routes } from "react-router-dom";

import { AuthProvider } from "@/components/AuthProvider";
import { AuthForm } from "@/components/AuthForm";
import { RequireAuth } from "@/components/RequireAuth";
import Landing from "@/pages/Landing";
import AppHome from "@/pages/AppHome";
import DevPreview from "@/pages/DevPreview";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-6xl font-extrabold">404</h1>
      <p className="text-muted-foreground">找不到這個頁面。</p>
      <Link to="/" className="font-semibold text-primary hover:underline">
        回首頁
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signin" element={<AuthForm mode="signin" />} />
          <Route path="/signup" element={<AuthForm mode="signup" />} />
          <Route
            path="/app"
            element={
              <RequireAuth>
                <AppHome />
              </RequireAuth>
            }
          />
          {import.meta.env.DEV && <Route path="/dev/app" element={<DevPreview />} />}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
