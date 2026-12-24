import { iconUrl } from './iconArt.js';

export default function Icon({ name, size = 16, className = '' }) {
  return <img className={`ico ${className}`} src={iconUrl(name)} width={size} height={size} alt="" draggable={false} />;
}
