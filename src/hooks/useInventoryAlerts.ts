import { useMemo } from 'react';
import { useLifeLink } from '../context/LifeLinkContext';
import { forecastDaysOfSupply, hoursUntilExpiry } from '../engine';

export function useInventoryAlerts() {
  const { batches, hospitals, inventorySummary } = useLifeLink();

  const expiringSoonBatches = useMemo(
    () =>
      batches
        .filter((b) => {
          if (b.status !== 'AVAILABLE' && b.status !== 'EXPIRING_SOON') return false;
          const hrs = hoursUntilExpiry(b.expiresAt);
          return hrs > 0 && hrs <= 72;
        })
        .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()),
    [batches],
  );

  const sensorAlerts = useMemo(
    () =>
      hospitals.flatMap((h) =>
        h.sensors
          .filter((s) => s.status !== 'NOMINAL')
          .map((s) => ({ hospitalId: h.id, hospitalName: h.name, sensor: s })),
      ),
    [hospitals],
  );

  const supplyForecast = useMemo(
    () =>
      inventorySummary.map((item) => ({
        ...item,
        forecast: forecastDaysOfSupply(item.availableUnits, Math.max(1.5, item.demandScore / 15)),
      })),
    [inventorySummary],
  );

  return {
    expiringSoonBatches,
    sensorAlerts,
    supplyForecast,
  };
}
