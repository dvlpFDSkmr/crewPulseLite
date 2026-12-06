import type { AppProps } from "next/app";
import "../styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <header className="topbar">CrewPulse CKP</header>
      <main className="page">
        <Component {...pageProps} />
      </main>
    </>
  );
}