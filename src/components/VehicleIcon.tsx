import { Bike, Bus, Car, Footprints, Gauge, Zap } from 'lucide-react';
import type { VehicleId } from '../../shared/types';

export const VEHICLE_OPTIONS: { id: VehicleId; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'bicikl', label: 'Bicikl' },
  { id: 'motor', label: 'Motor' },
  { id: 'bus', label: 'Autobus' },
  { id: 'trotinet', label: 'Trotinet' },
  { id: 'pjesak', label: 'Pješak' },
];

export function VehicleIcon({
  vehicle,
  className = 'w-4 h-4',
}: {
  vehicle: VehicleId;
  className?: string;
}) {
  switch (vehicle) {
    case 'bicikl':
      return <Bike className={className} />;
    case 'motor':
      return <Gauge className={className} />;
    case 'bus':
      return <Bus className={className} />;
    case 'trotinet':
      return <Zap className={className} />;
    case 'pjesak':
      return <Footprints className={className} />;
    case 'auto':
    default:
      return <Car className={className} />;
  }
}
