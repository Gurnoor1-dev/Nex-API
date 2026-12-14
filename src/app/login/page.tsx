import {Suspense} from "react";import LoginForm from "./login-form";import {LoginLoader} from "@/components/login-loader";
export default function LoginPage(){return <><LoginLoader/><Suspense fallback={<main className="auth"><p className="muted">Loading developer portal…</p></main>}><LoginForm/></Suspense></>}
