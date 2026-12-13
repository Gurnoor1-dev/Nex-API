import {Suspense} from "react";import LoginForm from "./login-form";
export default function LoginPage(){return <Suspense fallback={<main className="auth"><p className="muted">Loading developer portal…</p></main>}><LoginForm/></Suspense>}
