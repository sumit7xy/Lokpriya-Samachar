import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LanguageGate from "@/components/LanguageGate";
export const metadata: Metadata = { title: "Lokpriya Samachar | Independent journalism", description: "News, insight and perspectives from India and around the world." };
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="en"><body><LanguageGate/><Header/><main>{children}</main><Footer/></body></html>;
}
