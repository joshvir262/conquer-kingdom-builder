'use client';
import { useAuth } from "@/contexts/AuthContext";
import KingdomLoader from "@/components/KingdomLoader";

export default function Home() {
  const { user, loading, signInGuest, signInGoogle } = useAuth();

  if (loading) {
    return <div className="w-full h-screen bg-[#0a2e1d] flex items-center justify-center text-[#e3bd32] text-xl font-bold animate-pulse" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Consulting Maps...</div>;
  }

  if (!user) {
    return (
      <main className="w-full h-screen bg-[#0a2e1d] flex items-center justify-center relative shadow-inner" style={{ background: 'radial-gradient(circle at center, #1b3b22 0%, #031206 100%)' }}>
        <div className="bg-[#dccba2] p-10 rounded border-4 border-[#8B5A2B] shadow-[0_20px_50px_rgba(0,0,0,0.9)] flex flex-col items-center max-w-lg text-center" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
           <h1 className="text-4xl font-bold text-[#42210a] mb-2 drop-shadow-sm" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Conquer: Kingdom Builder</h1>
           <p className="text-[#5c4022] mb-8 font-bold border-t border-[#8B5A2B] pt-4 mt-2">Forge your empire. Defend your realm.</p>
           
           <button onClick={signInGoogle} className="w-full bg-[#1a120b] text-[#f0dfba] border-2 border-[#b38b3a] py-3 rounded mb-4 font-bold tracking-widest hover:border-[#dac69b] hover:bg-[#2a1d12] transition-colors shadow-lg" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
             Sign in with Google
           </button>
           
           <button onClick={signInGuest} className="w-full bg-[#3d2817] text-[#dac69b] border-2 border-[#8B5A2B] py-3 rounded font-bold tracking-widest hover:border-[#b38b3a] hover:bg-[#4a331e] transition-colors shadow-lg" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
             Play as Guest
           </button>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full h-screen overflow-hidden bg-black">
      <KingdomLoader />
    </main>
  );
}
