import { Link } from "react-router-dom";
type SeoPillarVariant = "full" | "mini";
export function SeoPillarSection({variant="full"}:{variant?:SeoPillarVariant}){
 return <section className="mt-12 border-t border-primary/20 pt-8"><h2 className="text-xl font-bold mb-3">Explore the OptiBay ecosystem</h2><p className="text-muted-foreground mb-4">OptiBay Core brings together technician scheduling, bay visibility, repair order coordination and professional development. The shop retains control over operational decisions.</p><div className="flex flex-wrap gap-4 text-sm"><Link className="text-accent hover:underline" to="/core">Explore Core</Link><Link className="text-accent hover:underline" to="/pricing">Pricing</Link><Link className="text-accent hover:underline" to="/beta">Private beta</Link></div></section>;
}
