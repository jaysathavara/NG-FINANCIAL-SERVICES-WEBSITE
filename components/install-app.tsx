"use client";
import {useEffect,useState} from 'react';
type PromptEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
export function InstallApp(){const [prompt,setPrompt]=useState<PromptEvent|null>(null);useEffect(()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});const handler=(e:Event)=>{e.preventDefault();setPrompt(e as PromptEvent)};window.addEventListener('beforeinstallprompt',handler);return()=>window.removeEventListener('beforeinstallprompt',handler)},[]);if(!prompt)return null;return <div className="install-banner"><span>Keep NG Financial Services on your home screen.</span><button onClick={async()=>{await prompt.prompt();setPrompt(null)}}>Install app</button></div>}
