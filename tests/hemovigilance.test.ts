import { describe, expect, it } from 'vitest';
import { findAvailableApheresisSlots } from '../src/engine/apheresisScheduler';
import { classifyTransfusionReaction } from '../src/engine/hemovigilance';

describe('Hemovigilance & Apheresis Scheduler', () => {
  it('classifies acute hemolytic transfusion reaction with flank pain', () => {
    const res = classifyTransfusionReaction({
      feverDeltaC: 1.5,
      hypotension: true,
      dyspneaOrHypoxia: false,
      urticariaOrWheeze: false,
      flankPainOrHemoglobinuria: true,
      jvdOrPulmonaryEdema: false,
      onsetMinutesFromStart: 15,
    });
    expect(res.suspectedReaction).toBe('ACUTE_HEMOLYTIC');
    expect(res.severity).toBe('LIFE_THREATENING');
    expect(res.stopTransfusionImmediately).toBe(true);
  });

  it('distinguishes TRALI from TACO based on JVD / volume overload', () => {
    const trali = classifyTransfusionReaction({
      feverDeltaC: 0.6,
      hypotension: false,
      dyspneaOrHypoxia: true,
      urticariaOrWheeze: false,
      flankPainOrHemoglobinuria: false,
      jvdOrPulmonaryEdema: false,
      onsetMinutesFromStart: 45,
    });
    expect(trali.suspectedReaction).toBe('TRALI');

    const taco = classifyTransfusionReaction({
      feverDeltaC: 0.2,
      hypotension: false,
      dyspneaOrHypoxia: true,
      urticariaOrWheeze: false,
      flankPainOrHemoglobinuria: false,
      jvdOrPulmonaryEdema: true,
      onsetMinutesFromStart: 90,
    });
    expect(taco.suspectedReaction).toBe('TACO');
  });

  it('finds available apheresis chairs without conflict', () => {
    const free = findAvailableApheresisSlots(
      [
        {
          id: 'S1',
          hospitalId: 'HOSP-02',
          chairNumber: 1,
          startHour: 10,
          durationHours: 2,
          donorId: 'D1',
          component: 'PLATELETS',
        },
      ],
      'HOSP-02',
      4,
      11,
    );
    expect(free).toEqual([2, 3, 4]);
  });
});
