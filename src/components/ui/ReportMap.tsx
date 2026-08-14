'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface ReportLocation {
  _id: string;
  disease: string;
  severityLevel: string;
  lat?: number;
  lng?: number;
}

export default function ReportMap({ reports }: { reports: ReportLocation[] }) {
  useEffect(() => {
    const container = L.DomUtil.get('surveillance-map');
    if (container != null) {
      (container as unknown as { _leaflet_id?: null })._leaflet_id = null;
    }

    const map = L.map('surveillance-map').setView([12.9716, 77.5946], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    reports.forEach((r) => {
      if (r.lat && r.lng) {
        const color = r.severityLevel === 'severe' ? '#ef4444' : r.severityLevel === 'moderate' ? '#f59e0b' : '#3b82f6';
        
        const circle = L.circleMarker([r.lat, r.lng], {
          radius: 8,
          fillColor: color,
          color: '#ffffff',
          weight: 2,
          opacity: 1,
          fillOpacity: 0.8,
        }).addTo(map);

        circle.bindPopup(
          `<div style="font-size: 12px; font-family: sans-serif;">
            <strong style="color: #0f172a;">${r.disease}</strong><br/>
            Severity: <span style="text-transform: uppercase; font-weight: bold; color: ${color};">${r.severityLevel}</span>
          </div>`
        );
      }
    });

    return () => {
      map.remove();
    };
  }, [reports]);

  return <div id="surveillance-map" className="w-full h-80 rounded-2xl overflow-hidden shadow-lg border border-slate-800" />;
}
