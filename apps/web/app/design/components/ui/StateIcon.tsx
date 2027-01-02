import type { IconStyleId } from '../../data/heyicons';
import { HeyIcon } from '../HeyIcon';

interface StateIconProps {
  active: boolean;
  idleName: string;
  activeName: string;
  variant?: IconStyleId;
  activeVariant?: IconStyleId;
  size: number;
  className?: string;
}

/** Two fixed-size layers keep layout stable and retarget smoothly when toggled. */
export function StateIcon({ active, idleName, activeName, variant = 'line', activeVariant = variant, size, className = '' }: StateIconProps) {
  return (
    <span aria-hidden="true" data-active={active} className={`hey-state-icon ${className}`} style={{ width: size, height: size }}>
      <HeyIcon name={idleName} variant={variant} size={size} className="hey-state-idle" />
      <HeyIcon name={activeName} variant={activeVariant} size={size} className="hey-state-active" />
    </span>
  );
}
