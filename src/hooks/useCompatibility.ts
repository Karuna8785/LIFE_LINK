import { useMemo, useState } from 'react';
import {
  ALL_BLOOD_GROUPS,
  COMPONENT_SPECS,
  evaluateCompatibility,
  getCompatibleDonorGroups,
} from '../engine';
import type { BloodComponent, BloodGroup } from '../types';

export function useCompatibility() {
  const [recipientGroup, setRecipientGroup] = useState<BloodGroup>('O-');
  const [donorGroup, setDonorGroup] = useState<BloodGroup>('O-');
  const [component, setComponent] = useState<BloodComponent>('PACKED_RBC');

  const evaluation = useMemo(
    () => evaluateCompatibility(donorGroup, recipientGroup, component),
    [donorGroup, recipientGroup, component],
  );

  const compatibleDonors = useMemo(
    () => getCompatibleDonorGroups(recipientGroup, component),
    [recipientGroup, component],
  );

  const matrix = useMemo(() => {
    return ALL_BLOOD_GROUPS.map((rec) => ({
      recipient: rec,
      cells: ALL_BLOOD_GROUPS.map((don) => evaluateCompatibility(don, rec, component)),
    }));
  }, [component]);

  return {
    recipientGroup,
    setRecipientGroup,
    donorGroup,
    setDonorGroup,
    component,
    setComponent,
    componentSpec: COMPONENT_SPECS[component],
    evaluation,
    compatibleDonors,
    matrix,
  };
}
