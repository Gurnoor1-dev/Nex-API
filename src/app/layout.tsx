import type {Metadata} from "next";import "./globals.css";
export const metadata:Metadata={title:"NEX API — Infinite Flight data, connected",description:"A unified API for Infinite Flight community events and IFATC schedules."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
