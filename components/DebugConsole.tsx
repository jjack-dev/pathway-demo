'use client';

import React, { useState, useEffect, useRef } from 'react';

interface LogEntry {
  time: string;
  level: 'log' | 'error' | 'warn' | 'info' | 'network';
  message: string;
}

/**
 * On-screen debug console for iOS Capacitor WebView.
 * Shows JS errors, console logs, and network failures.
 * Triple-tap anywhere to toggle visibility.
 * Only renders when localStorage has `debug_console=1`.
 */
export default function DebugConsole() {
  const [visible, setVisible] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<{ count: number; timer: ReturnType<typeof setTimeout> | null }>({ count: 0, timer: null });

  useEffect(() => {
    // Enable if localStorage flag is set, or always enable in Capacitor
    const isCapacitor = typeof window !== 'undefined' && (
      (window as any).Capacitor !== undefined ||
      window.location.protocol === 'capacitor:' ||
      window.location.hostname === 'localhost' && window.location.port === ''
    );
    const debugFlag = typeof window !== 'undefined' && localStorage.getItem('debug_console') === '1';
    setEnabled(isCapacitor || debugFlag);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const addLog = (level: LogEntry['level'], ...args: any[]) => {
      const message = args.map(a => {
        try { return typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a); }
        catch { return String(a); }
      }).join(' ');
      const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLogs(prev => [...prev.slice(-200), { time, level, message }]);
    };

    // Intercept console methods
    const origLog = console.log;
    const origError = console.error;
    const origWarn = console.warn;
    const origInfo = console.info;

    console.log = (...args) => { origLog(...args); addLog('log', ...args); };
    console.error = (...args) => { origError(...args); addLog('error', ...args); };
    console.warn = (...args) => { origWarn(...args); addLog('warn', ...args); };
    console.info = (...args) => { origInfo(...args); addLog('info', ...args); };

    // Catch unhandled errors
    const onError = (e: ErrorEvent) => addLog('error', `UNCAUGHT: ${e.message} at ${e.filename}:${e.lineno}`);
    const onRejection = (e: PromiseRejectionEvent) => addLog('error', `UNHANDLED REJECTION: ${e.reason}`);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);

    // Intercept fetch to log network errors
    const origFetch = window.fetch;
    window.fetch = async (...args) => {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
      try {
        const res = await origFetch(...args);
        if (!res.ok) addLog('network', `${res.status} ${(args[1] as any)?.method || 'GET'} ${url}`);
        return res;
      } catch (err) {
        addLog('network', `FETCH FAILED: ${(args[1] as any)?.method || 'GET'} ${url} — ${err}`);
        throw err;
      }
    };

    // Triple-tap to toggle
    const onTouchEnd = () => {
      tapRef.current.count++;
      if (tapRef.current.timer) clearTimeout(tapRef.current.timer);
      tapRef.current.timer = setTimeout(() => { tapRef.current.count = 0; }, 500);
      if (tapRef.current.count >= 3) {
        setVisible(v => !v);
        tapRef.current.count = 0;
      }
    };
    document.addEventListener('touchend', onTouchEnd);

    addLog('info', `Debug console active. API_BASE=${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}`);
    addLog('info', `Location: ${window.location.href}`);
    addLog('info', `Protocol: ${window.location.protocol}, Host: ${window.location.host}`);

    return () => {
      console.log = origLog;
      console.error = origError;
      console.warn = origWarn;
      console.info = origInfo;
      window.fetch = origFetch;
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
      document.removeEventListener('touchend', onTouchEnd);
    };
  }, [enabled]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  if (!enabled || !visible) return null;

  const levelColors: Record<string, string> = {
    log: '#ccc', error: '#ff6b6b', warn: '#ffd93d', info: '#6bcfff', network: '#ff9f43',
  };

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, height: '40vh',
      backgroundColor: 'rgba(0,0,0,0.92)', zIndex: 99999,
      fontFamily: 'monospace', fontSize: 11, color: '#ccc',
      display: 'flex', flexDirection: 'column',
      borderTop: '2px solid #444',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', backgroundColor: '#333' }}>
        <span style={{ fontWeight: 700, color: '#6bcfff' }}>Debug Console ({logs.length})</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setLogs([])} style={{ background: 'none', border: 'none', color: '#ffd93d', fontSize: 11, cursor: 'pointer' }}>Clear</button>
          <button onClick={() => setVisible(false)} style={{ background: 'none', border: 'none', color: '#ff6b6b', fontSize: 11, cursor: 'pointer' }}>Close</button>
        </div>
      </div>
      <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', padding: '4px 8px' }}>
        {logs.map((entry, i) => (
          <div key={i} style={{ borderBottom: '1px solid #333', padding: '2px 0', wordBreak: 'break-all' }}>
            <span style={{ color: '#666' }}>{entry.time}</span>{' '}
            <span style={{ color: levelColors[entry.level], fontWeight: 600 }}>[{entry.level.toUpperCase()}]</span>{' '}
            <span>{entry.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
