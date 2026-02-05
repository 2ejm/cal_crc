
import React, { useState, useEffect, useCallback } from 'react';
import { calculateCrc16, hexToUint8Array, asciiToUint8Array } from './utils/crc';
import { CrcResult, InputMode } from './types';

const Header: React.FC = () => (
  <header className="py-8 px-4 text-center">
    <div className="inline-flex items-center gap-3 mb-2">
      <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-200">
        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">CRC-16 Modbus</h1>
    </div>
    <p className="text-sm text-slate-500 font-medium">0xA001 Polynomial | 0xFFFF Initial</p>
  </header>
);

const App: React.FC = () => {
  const [input, setInput] = useState<string>('01 03 00 00 00 02');
  const [mode, setMode] = useState<InputMode>('HEX');
  const [result, setResult] = useState<CrcResult | null>(null);

  const performCalculation = useCallback(() => {
    try {
      let data: Uint8Array;
      if (mode === 'HEX') {
        data = hexToUint8Array(input);
      } else {
        data = asciiToUint8Array(input);
      }
      setResult(data.length > 0 ? calculateCrc16(data) : null);
    } catch (err) {
      setResult(null);
    }
  }, [input, mode]);

  useEffect(() => {
    performCalculation();
  }, [performCalculation]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center pb-12">
      <Header />
      
      <main className="w-full max-w-2xl px-4 space-y-6">
        {/* Input Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Input Data</h2>
            <div className="flex bg-slate-100 p-1 rounded-lg">
              {(['HEX', 'ASCII'] as InputMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${
                    mode === m ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <div className="p-6">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'HEX' ? 'E.g. 01 03 00 00' : 'Type some text...'}
              className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none"
            />
            <p className="mt-3 text-[11px] text-slate-400 font-medium">
              {mode === 'HEX' ? 'HEX FORMAT (SPACE SEPARATED)' : 'ASCII TEXT FORMAT'}
            </p>
          </div>
        </section>

        {/* Results Section */}
        {result && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="p-5 border-b border-slate-100">
              <h2 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Calculation Results</h2>
            </div>
            <div className="p-6 space-y-6">
              {/* Primary Values */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase block mb-1">CRC (HEX)</span>
                  <span className="text-3xl font-mono font-black text-indigo-700 tracking-tighter">{result.hex}</span>
                </div>
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">CRC (INT)</span>
                  <span className="text-3xl font-mono font-black text-slate-700 tracking-tighter">{result.crc}</span>
                </div>
              </div>

              {/* Byte Detail */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl flex flex-col items-center border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase mb-1">Low Byte (crcl)</span>
                  <code className="text-lg font-mono font-bold text-slate-800">0x{result.lowByte.toString(16).toUpperCase().padStart(2, '0')}</code>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl flex flex-col items-center border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase mb-1">High Byte (crch)</span>
                  <code className="text-lg font-mono font-bold text-slate-800">0x{result.highByte.toString(16).toUpperCase().padStart(2, '0')}</code>
                </div>
              </div>

              {/* Full Packet (Appended Message) */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Full Message (Data + CRC L/H)</span>
                <div className="p-5 bg-slate-900 rounded-2xl border-l-4 border-emerald-500 overflow-x-auto shadow-inner group">
                  <div className="font-mono text-sm whitespace-nowrap flex items-center gap-2">
                    <span className="text-slate-400">{result.appendedHex.split(' ').slice(0, -2).join(' ')}</span>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20 font-bold">
                      {result.appendedHex.split(' ').slice(-2).join(' ')}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest">
                    <span className="text-slate-500">Payload</span>
                    <span className="text-emerald-500/70">CRC Appended</span>
                  </div>
                </div>
              </div>
              
              {/* Calculation Process (New Section) */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Calculation Process (Trace)</span>
                <div className="border border-slate-100 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2 grid grid-cols-4 text-[9px] font-black uppercase text-slate-400 border-b border-slate-100">
                    <span>Byte</span>
                    <span>Init CRC</span>
                    <span>XOR Res</span>
                    <span>Final CRC</span>
                  </div>
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 bg-white">
                    {result.steps.map((step) => (
                      <div key={step.byteIndex} className="px-4 py-3 grid grid-cols-4 items-center text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-300">#{step.byteIndex + 1}</span>
                          <span className="font-bold text-indigo-600">{step.byteHex}</span>
                        </div>
                        <span className="text-slate-500">{step.preCrcHex}</span>
                        <span className="text-slate-500 font-medium">{step.postXorCrcHex}</span>
                        <span className="text-slate-800 font-bold">{step.postStepCrcHex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-auto py-8 text-slate-400 text-[11px] font-medium uppercase tracking-widest">
        CRC-16/MODBUS • Right-Shift 0xA001 Implementation
      </footer>
    </div>
  );
};

export default App;
