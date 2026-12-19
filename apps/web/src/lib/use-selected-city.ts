import type { City } from '@quadrativa/contracts';
import { useState } from 'react';

const STORAGE_KEY = 'quadrativa.cityId';

// The device can refuse the storage: site data blocked, private window or no space left.
const readSavedId = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};
const saveId = (id: string) => {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // The choice still holds in memory, until the reload.
  }
};

/**
 * The city chosen on this device, or the pilot when there is none or it is no longer in the list. There is no city
 * until the list arrives.
 */
export const useSelectedCity = (cities: City[] | undefined) => {
  const [selectedId, setSelectedId] = useState(readSavedId);

  const city = cities?.find(({ id }) => id === selectedId) ?? cities?.find(({ isPilot }) => isPilot);
  const selectCity = (id: string) => {
    setSelectedId(id);
    saveId(id);
  };

  return { city, selectCity };
};
