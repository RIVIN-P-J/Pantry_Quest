import React, { useEffect, useRef, useState } from 'react';
import { Camera, ScanBarcode, X } from 'lucide-react';
import { SAMPLE_BARCODES } from '../data/constants';

export default function BarcodeScannerModal({ open, onClose, onDetected }) {
  const videoRef = useRef(null);
  const [manualCode, setManualCode] = useState('');
  const [cameraSupported] = useState(() => typeof window !== 'undefined' && 'BarcodeDetector' in window);
  const [cameraError, setCameraError] = useState('');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!open || !cameraSupported) return;
    let stream = null;
    let rafId = null;
    let cancelled = false;

    async function startScanner() {
      try {
        setCameraError('');
        setScanning(true);
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const detector = new window.BarcodeDetector({
          formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128']
        });

        const tick = async () => {
          if (cancelled || !videoRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              handleLookup(barcodes[0].rawValue);
              return;
            }
          } catch {
            // continue polling frames
          }
          rafId = requestAnimationFrame(tick);
        };
        rafId = requestAnimationFrame(tick);
      } catch {
        setCameraError('Camera unavailable or permission denied. Use manual barcode entry below!');
        setScanning(false);
      }
    }

    startScanner();
    return () => {
      cancelled = true;
      setScanning(false);
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [open, cameraSupported]);

  if (!open) return null;

  function handleLookup(code) {
    const trimmed = code.trim();
    const match = SAMPLE_BARCODES[trimmed];
    if (match) {
      onDetected({ ...match, barcode: trimmed });
      onClose();
    } else {
      onDetected({
        name: `Scanned Item (${trimmed})`,
        category: 'Others',
        quantity: 1,
        unit: 'pcs',
        storageLocation: 'Pantry',
        shelfLifeDays: 7,
        barcode: trimmed
      });
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="barcode-modal-title"
    >
      <div className="pq-card rounded-b-none rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 pb-7 safe-bottom relative">
        <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-3 sm:hidden" aria-hidden="true" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close barcode scanner"
          className="absolute top-3.5 right-3.5 p-1.5 rounded-full hover:bg-black/5"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-3">
          <div className="p-2 rounded-xl bg-leaf-100 text-leaf-700">
            <ScanBarcode className="w-5 h-5" />
          </div>
          <div>
            <h2 id="barcode-modal-title" className="font-display text-lg font-bold">
              Barcode Scanner
            </h2>
            <p className="text-xs opacity-75">Scan a grocery barcode or try a sample code</p>
          </div>
        </div>

        {cameraSupported && !cameraError ? (
          <div className="rounded-2xl overflow-hidden bg-slate-900 aspect-video mb-4 relative flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
            {scanning && (
              <span className="absolute bottom-2 left-2 text-[11px] bg-black/60 text-white px-2.5 py-1 rounded-full flex items-center gap-1">
                <Camera className="w-3.5 h-3.5" /> Aim at barcode…
              </span>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-cream-100 border border-cream-200 p-3 text-xs text-slate-600 mb-4">
            {cameraError || 'Browser BarcodeDetector is not supported here — enter a barcode manually or pick a quick demo code below.'}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manualCode.trim()) handleLookup(manualCode);
          }}
          className="flex gap-2 mb-4"
        >
          <label htmlFor="manual-barcode" className="sr-only">
            Barcode number
          </label>
          <input
            id="manual-barcode"
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter barcode (e.g. 012345678905)"
            className="flex-1 px-3 py-2 rounded-xl border border-cream-200 bg-white text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-leaf-400"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-leaf-600 hover:bg-leaf-700 text-white text-sm font-bold transition"
          >
            Lookup
          </button>
        </form>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-2">
            Quick Demo Barcodes
          </p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(SAMPLE_BARCODES).map(([code, item]) => (
              <button
                key={code}
                type="button"
                onClick={() => handleLookup(code)}
                className="text-left p-2 rounded-xl border border-cream-200 hover:border-leaf-400 hover:bg-leaf-50 transition text-xs"
              >
                <p className="font-bold text-slate-800">{item.name}</p>
                <p className="opacity-65 font-mono text-[11px]">{code}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
