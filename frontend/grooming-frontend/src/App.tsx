import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Home from "./pages/Home";
import GroomerDashboard from "./pages/GroomerDashboard";
import FindGroomers from "./pages/FindGroomers";
import MyPets from "./pages/MyPets";
import Settings from "./pages/Settings";
import "leaflet/dist/leaflet.css";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { RequireAuth, RequireRole } from "./components/RequireAuth";
import AuthPanel from "./pages/AuthPanel";

const queryClient = new QueryClient();

function Toolbar() {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const onLoginPage = loc.pathname === "/";

  if (onLoginPage) return null;

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-2 py-1 rounded transition-colors ${
      isActive ? "bg-gray-700 text-white" : "hover:text-gray-300"
    }`;

  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      <div className="font-bold text-lg">GroomBook</div>
      <div className="flex items-center gap-2">
        {user?.role === "OWNER" && (
          <>
            <NavLink to="/groomers" className={linkCls}>Groomers</NavLink>
            <NavLink to="/mypets" className={linkCls}>My Pets</NavLink>
          </>
        )}
        {user?.role === "GROOMER" && (
          <NavLink to="/groomer" className={linkCls}>Groomer</NavLink>
        )}

        {user && <NavLink to="/settings" className={linkCls}>Settings</NavLink>}
        {user && (
          <button onClick={logout} className="ml-2 text-sm underline hover:text-gray-300">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toolbar />
          <div className="p-4">
            <Routes>
              <Route path="/" element={<AuthPanel />} />
              <Route path="/home" element={<Home />} />

              <Route path="/groomers" element={<RequireRole roles={["OWNER"]}>
                <FindGroomers />
              </RequireRole>} />

              <Route path="/mypets" element={<RequireRole roles={["OWNER"]}>
                <MyPets />
              </RequireRole>
              } />

              <Route path="/groomer" element={<RequireRole roles={["GROOMER"]}>
                <GroomerDashboard />
              </RequireRole>} />

              <Route path="/settings" element={<RequireAuth>
                <Settings />
              </RequireAuth>} />

              <Route path="*" element={<div className="p-6 text-xl">Page not found</div>} />
            </Routes>
          </div>
        </BrowserRouter>
        <ReactQueryDevtools initialIsOpen={false} />
      </AuthProvider>
    </QueryClientProvider>
  );
}
