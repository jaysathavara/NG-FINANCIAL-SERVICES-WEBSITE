"use client";
export default function ErrorPage({reset}:{reset:()=>void}){return <main className="section prose narrow"><h1>We couldn’t load this page.</h1><p>Please try again. For assistance, call 9773172110.</p><button className="button" onClick={reset}>Try again</button></main>}
