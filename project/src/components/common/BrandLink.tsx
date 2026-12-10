import {Link} from 'react-router-dom';
import {MapPin} from 'lucide-react';
import '../../styles/brand.css';
export default function BrandLink({className='',light=false}: {className?: string;light?: boolean}) {
  return <Link to="/" className={`cochaya-brand${light?' is-light':''} ${className}`} aria-label="cochaYa!, inicio"><span className="cochaya-brand-mark"><MapPin size={21} strokeWidth={2.1} aria-hidden="true"/></span><span className="cochaya-brand-word">cochaYa<span>!</span></span></Link>;
}
