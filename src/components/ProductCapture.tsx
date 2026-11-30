import { useState } from "react";
import captures from "@/content/demo/screenshots.json";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Maximize2 } from "lucide-react";

export function ProductCapture({id, eager=false}: {id:string; eager?:boolean}) {
  const shot=captures.find(s=>s.id===id);
  if(!shot) return null;
  return <figure className="min-w-0">
    <Dialog><DialogTrigger asChild><button type="button" className="block relative w-full rounded-xl overflow-hidden border border-primary/35 bg-card shadow-[var(--glow-soft)] group focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" aria-label={"Enlarge screenshot: "+shot.composition}>
      <img src={shot.src} srcSet={shot.srcSet} sizes="(max-width: 768px) 100vw, 1200px" width={shot.width} height={shot.height} alt={shot.composition} loading={eager?"eager":"lazy"} decoding="async" className="block w-full h-auto"/>
      <span className="absolute bottom-3 right-3 rounded-md bg-background/90 border border-primary/30 p-2 text-accent"><Maximize2 className="h-5 w-5"/></span>
    </button></DialogTrigger><DialogContent className="max-w-[95vw] max-h-[95vh] overflow-auto bg-background p-4"><DialogTitle>{shot.composition}</DialogTitle><img src={shot.src} width={shot.width} height={shot.height} alt={shot.composition} className="w-full h-auto object-contain max-h-[80vh]"/></DialogContent></Dialog>
    <figcaption className="text-xs text-muted-foreground mt-3">Actual OptiBay interface · Synthetic demonstration records · Select to enlarge</figcaption>
  </figure>;
}

export function CaptureSwitch({choices,initial}: {choices:{label:string;id:string}[];initial?:string}) {
  const [id,setId]=useState(initial||choices[0].id);
  return <div className="min-w-0"><div className="flex flex-wrap gap-2 mb-4">{choices.map(c=><Button key={c.id} variant={id===c.id?"default":"outline"} size="sm" aria-pressed={id===c.id} onClick={()=>setId(c.id)}>{c.label}</Button>)}</div><ProductCapture id={id}/></div>;
}
