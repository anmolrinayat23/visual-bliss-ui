import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { IqArenaTerms } from "@/components/iq-arena/ArenaShared";

/** Full IQ Arena 2027 Terms & Conditions, on their own page (brief: "Full Terms move to their own page"). */
const IqArenaTermsPage = () => {
  useEffect(() => {
    document.title = "IQ Arena 2027: Terms & Conditions | Educate Me";
  }, []);
  return (
    <div className="min-h-screen bg-[#FBFBF8] font-poppins">
      <Header />
      <main className="container mx-auto px-4 pb-16 pt-28 sm:pt-32">
        <Link to="/iq-arena" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F1B4D] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to IQ Arena 2027
        </Link>
        <h1 className="mt-4 font-anton text-5xl uppercase leading-none text-[#0F1B4D] sm:text-6xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-slate-600">IQ Arena 2027 · The Ultimate Quiz Championship</p>
        <div className="mt-8 rounded-[24px] bg-[#0F1B4D] p-6 text-white sm:p-10">
          <IqArenaTerms />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default IqArenaTermsPage;
