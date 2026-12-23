import React, { useMemo, useState } from 'react';
import { Code2, Download } from 'lucide-react';
import { useLifeLink } from '../../context/LifeLinkContext';
import { buildRegionalFhirBundle } from '../../engine/fhirAdapter';

export const ReportExporter: React.FC = () => {
  const { hospitals, batches, emergencies, donors, pushToast } = useLifeLink();
  const [showPreview, setShowPreview] = useState(false);

  const fhirBundle = useMemo(
    () => buildRegionalFhirBundle({ hospitals, batches, emergencies, donors }),
    [hospitals, batches, emergencies, donors],
  );

  const downloadFhir = () => {
    const blob = new Blob([JSON.stringify(fhirBundle, null, 2)], { type: 'application/fhir+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifelink-fhir-r4-bundle.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'FHIR R4 Bundle Exported',
      message: `Exported ${fhirBundle.total} clinical resources.`,
      type: 'success',
    });
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">
            <Code2 size={17} color="var(--accent-violet)" />
            HL7 FHIR R4 Interoperability Export
          </h3>
          <p className="card-subtitle">
            Export Organizations, BiologicallyDerivedProducts, ServiceRequests & Patients
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-sm" onClick={() => setShowPreview((p) => !p)}>
            {showPreview ? 'Hide Preview' : 'Preview Bundle'}
          </button>
          <button type="button" className="btn btn-sm btn-cyan" onClick={downloadFhir}>
            <Download size={14} />
            Export FHIR JSON ({fhirBundle.total})
          </button>
        </div>
      </div>

      {showPreview && (
        <pre
          className="mono"
          style={{
            background: 'var(--bg-elevated)',
            padding: 12,
            borderRadius: 8,
            maxHeight: 240,
            overflow: 'auto',
            fontSize: 11.5,
            margin: 0,
          }}
        >
          {JSON.stringify(fhirBundle, null, 2).slice(0, 2200)}...
        </pre>
      )}
    </div>
  );
};
