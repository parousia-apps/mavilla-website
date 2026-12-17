import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import PageLoader from "@/components/PageLoader";
import WhatsAppButton from "@/components/WhatsAppButton";
import { hotel } from "@/lib/hotel";

const motionFlag = `(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=document.documentElement;h.classList.add('motion');try{if(!sessionStorage.getItem('mavilla-splash')){h.classList.add('splash');window.__curtain=true}}catch(e){}})()`;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      <a href="#contenu" className="skip">Aller au contenu</a>
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
      <WhatsAppButton href={`https://wa.me/${hotel.whatsapp}`} />
      <PageLoader />
      <Motion />
    </>
  );
}
