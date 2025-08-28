// src/pages/AuthPanel.tsx
import { useState } from "react";
import { doSignUp, doSignIn, confirm, resendCode, startReset, finishReset, doSignOut, currentUser } from "../auth/client";
import { useNavigate } from "react-router-dom";

const isEmail = (v: string) => /\S+@\S+\.\S+/.test(v);
const usernameLooksValid = (v: string) => !!v && !/\s/.test(v) && !v.includes("@");

export default function AuthPanel() {
  const [mode, setMode] = useState<"signin"|"signup"|"confirm"|"forgot"|"reset">("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode]         = useState("");
  const [newPass, setNewPass]   = useState("");
  const [msg, setMsg]           = useState<string | null>(null);
  const [loading, setLoading]   = useState(false);
  const nav = useNavigate();

  const run = (fn: () => Promise<any>) => async () => {
    setMsg(null); setLoading(true);
    try { await fn(); }
    catch (e: any) { setMsg(e?.message ?? "Something went wrong"); }
    finally { setLoading(false); }
  };

  const inputCls = "w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none";
  const btnCls   = "rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 text-sm font-medium disabled:opacity-50";

  return (
    <div className="grid place-items-center min-h-[calc(100dvh-3.5rem)] px-4">
      <div className="bg-white shadow-md rounded-xl border border-slate-200 p-6 w-full max-w-md">
        <h1 className="text-xl font-semibold mb-1">Welcome</h1>
        <p className="text-slate-600 mb-6">Sign in or create an account to continue.</p>

        {msg && (
          <div className="mb-4 rounded-md bg-amber-50 border border-amber-200 text-amber-900 px-3 py-2 text-sm">
            {msg}
          </div>
        )}

        {mode === "signin" && (
          <div className="space-y-4">
            <input className={inputCls} placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
            <input className={inputCls} type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <div className="flex gap-2">
              <button className={btnCls} disabled={loading} onClick={run(async () => {
                if (!usernameLooksValid(username)) throw new Error("Enter a valid username (no spaces or @).");
                await doSignIn(username, password);
                setMsg("Signed in");
                nav("/home");
              })}>Sign in</button>
              <button className="text-sm underline" onClick={()=>setMode("signup")}>Create account</button>
              <button className="text-sm underline" onClick={()=>setMode("forgot")}>Forgot password</button>
            </div>
          </div>
        )}

        {mode === "signup" && (
          <div className="space-y-4">
            <input className={inputCls} placeholder="choose a username" value={username} onChange={e=>setUsername(e.target.value)} />
            <input className={inputCls} placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input className={inputCls} type="password" placeholder="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <div className="flex gap-2">
              <button className={btnCls} disabled={loading} onClick={run(async () => {
                if (!usernameLooksValid(username)) throw new Error("Username can't have spaces or @");
                if (!isEmail(email)) throw new Error("Enter a valid email");
                await doSignUp({ username, email, password });
                setMode("confirm");
                setMsg("Sign-up created. Check your email for the code.");
              })}>Sign up</button>
              <button className="text-sm underline" onClick={()=>setMode("signin")}>Back</button>
            </div>
          </div>
        )}

        {mode === "confirm" && (
          <div className="space-y-4">
            <input className={inputCls} placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
            <input className={inputCls} placeholder="verification code" value={code} onChange={e=>setCode(e.target.value)} />
            <div className="flex gap-2">
              <button className={btnCls} disabled={loading} onClick={run(async () => {
                await confirm(username, code);
                setMode("signin");
                setMsg("Account confirmed. You can sign in now.");
              })}>Confirm</button>
              <button className="text-sm underline" onClick={run(async () => {
                await resendCode(username);
                setMsg("Code resent");
              })}>Resend code</button>
            </div>
          </div>
        )}

        {mode === "forgot" && (
          <div className="space-y-4">
            <input className={inputCls} placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
            <div className="flex gap-2">
              <button className={btnCls} disabled={loading} onClick={run(async () => {
                await startReset(username);
                setMode("reset");
                setMsg("Reset code sent to your email");
              })}>Send reset code</button>
              <button className="text-sm underline" onClick={()=>setMode("signin")}>Back</button>
            </div>
          </div>
        )}

        {mode === "reset" && (
          <div className="space-y-4">
            <input className={inputCls} placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
            <input className={inputCls} placeholder="reset code" value={code} onChange={e=>setCode(e.target.value)} />
            <input className={inputCls} type="password" placeholder="new password" value={newPass} onChange={e=>setNewPass(e.target.value)} />
            <div className="flex gap-2">
              <button className={btnCls} disabled={loading} onClick={run(async () => {
                await finishReset(username, code, newPass);
                setMode("signin");
                setMsg("Password reset. Sign in.");
              })}>Reset</button>
              <button className="text-sm underline" onClick={()=>setMode("signin")}>Back</button>
            </div>
          </div>
        )}

        <hr className="my-6" />
        <div className="flex gap-2">
          <button className="rounded-lg bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 text-sm"
            onClick={run(async () => {
              try { await currentUser(); await doSignOut(); setMsg("Signed out"); }
              catch { setMsg("Not signed in"); }
            })}
          >Sign out</button>
          <button className="text-sm underline" onClick={()=>nav("/home")}>Skip for now</button>
        </div>
      </div>
    </div>
  );
}
