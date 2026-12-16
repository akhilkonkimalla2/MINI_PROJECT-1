import { AlertTriangle, Check, Copy, HeartPulse, MapPin, PhoneCall, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';
import { EMERGENCY_CONTACTS } from '../data/campusData';

export default function SosModal({ isOpen, onClose }) {
  const [copiedPin, setCopiedPin] = useState(false);

  if (!isOpen) return null;

  const copyCampusLocation = async () => {
    try {
      await navigator.clipboard.writeText(
        'Sri Vishnu Educational Society Campus, Vishnupur, Bhimavaram, AP 534202'
      );
      setCopiedPin(true);
      setTimeout(() => setCopiedPin(false), 1800);
    } catch {
      setCopiedPin(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h2 id="sos-modal-title" className="text-base font-bold text-navy-900">
                Emergency SOS & Medical
              </h2>
              <p className="text-xs font-medium text-rose-600">
                24/7 Campus Rapid Response · Vishnupur
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SOS panel"
            className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Emergency Dial Cards */}
        <div className="space-y-2.5">
          {EMERGENCY_CONTACTS.map((contact) => (
            <a
              key={contact.id}
              href={`tel:${contact.phone}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-rose-300 hover:bg-rose-50/40"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                    {contact.badge}
                  </span>
                  <h3 className="truncate text-sm font-bold text-navy-900">{contact.title}</h3>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-600">{contact.subtitle}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow-xs">
                <PhoneCall className="h-3.5 w-3.5" />
                <span>{contact.displayPhone}</span>
              </span>
            </a>
          ))}
        </div>

        {/* National Emergency Strip */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-navy-900 px-3.5 py-2.5 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ShieldAlert className="h-4 w-4 text-rose-400" />
            <span>National Emergency / Ambulance</span>
          </div>
          <div className="flex gap-2">
            <a
              href="tel:108"
              className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold hover:bg-white/25"
            >
              108
            </a>
            <a
              href="tel:112"
              className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-bold hover:bg-rose-500"
            >
              112
            </a>
          </div>
        </div>

        {/* Copy Campus Address */}
        <button
          type="button"
          onClick={copyCampusLocation}
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-meadow-600/20 bg-meadow-50 px-3.5 py-2.5 text-left transition hover:bg-meadow-100 cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="h-4 w-4 shrink-0 text-meadow-700" />
            <span className="truncate text-xs font-semibold text-navy-900">
              Vishnu Campus, Vishnupur, Bhimavaram 534202
            </span>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-meadow-700">
            {copiedPin ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedPin ? 'Copied' : 'Copy'}
          </span>
        </button>

        <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-slate-500">
          <AlertTriangle className="h-3 w-3 text-amber-500" />
          Medical Center is beside Academic Row (Zone Z5)
        </p>
      </div>
    </div>
  );
}
