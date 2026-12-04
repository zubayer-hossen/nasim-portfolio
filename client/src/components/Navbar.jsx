import { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
export default function Navbar({settings={}}) {
  const [open,setOpen]=useState(false);
  const links=[['About','#about'],['Journey','#education'],['Skills','#skills'],['Projects','#projects'],['Gallery','#gallery'],['Contact','#contact']];
  return <header className="nav-wrap"><nav className="nav container">
    <a className="brand" href="#home">{settings.logoText || 'N.'}<span>NASIM UDDIN</span></a>
    <div className="nav-links">{links.map(([label,href])=><a key={href} href={href}>{label}</a>)}</div>
    <a className="nav-cta" href="#contact">Let’s talk <ArrowUpRight size={15}/></a>
    <button className="menu-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
  </nav>{open&&<div className="mobile-menu">{links.map(([label,href])=><a onClick={()=>setOpen(false)} key={href} href={href}>{label}</a>)}</div>}</header>;
}
