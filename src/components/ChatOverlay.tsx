import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/hooks/useChat';
import { ChatMessage } from '@/types/game';

interface Props {
   uid: string;
   allianceId: string | null;
}

export default function ChatOverlay({ uid, allianceId }: Props) {
   const { globalMessages, allianceMessages, sendMessage } = useChat(uid, allianceId);
   
   const [minimized, setMinimized] = useState(true);
   const [activeTab, setActiveTab] = useState<'global' | 'alliance'>('global');
   const [inputText, setInputText] = useState('');
   
   const messagesEndRef = useRef<HTMLDivElement>(null);

   const messages = activeTab === 'global' ? globalMessages : allianceMessages;

   // Auto-scroll to bottom when new messages arrive
   useEffect(() => {
      if (!minimized) {
         messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
   }, [messages, minimized, activeTab]);

   const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!inputText.trim()) return;
      const channel = activeTab === 'global' ? 'global' : allianceId;
      if (!channel) return;
      
      const success = await sendMessage(inputText, channel);
      if (success) {
         setInputText('');
      }
   };

   if (minimized) {
      return (
         <div className="fixed bottom-4 left-4 z-[90]">
            <button 
               onClick={() => setMinimized(false)}
               className="bg-[#1a120b] border-2 border-[#b38b3a] text-[#f0dfba] rounded-full w-14 h-14 flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.8)] hover:scale-105 transition-transform"
               title="Open Chat"
            >
               💬
            </button>
         </div>
      );
   }

   return (
      <div className="fixed bottom-4 left-4 z-[90] w-80 h-96 bg-[#1a120b]/90 border-2 border-[#8B5A2B] rounded shadow-[0_0_20px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden backdrop-blur-sm">
         
         {/* Header & Tabs */}
         <div className="flex bg-[#23170e] border-b border-[#8B5A2B]">
            <button 
               onClick={() => setActiveTab('global')}
               className={`flex-1 py-2 font-bold text-sm tracking-wider uppercase transition-colors ${activeTab === 'global' ? 'text-[#e3bd32] border-b-2 border-[#e3bd32]' : 'text-gray-500 hover:text-gray-300'}`}
               style={{ fontFamily: 'var(--font-cinzel), serif' }}
            >
               Global
            </button>
            <button 
               onClick={() => setActiveTab('alliance')}
               disabled={!allianceId}
               className={`flex-1 py-2 font-bold text-sm tracking-wider uppercase transition-colors ${!allianceId ? 'text-gray-700 cursor-not-allowed' : activeTab === 'alliance' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}
               style={{ fontFamily: 'var(--font-cinzel), serif' }}
               title={!allianceId ? 'Join an alliance first' : ''}
            >
               Alliance
            </button>
            <button 
               onClick={() => setMinimized(true)}
               className="px-3 text-[#8B5A2B] hover:text-white transition-colors"
            >
               &times;
            </button>
         </div>

         {/* Messages Area */}
         <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar text-sm" style={{ scrollbarWidth: 'thin', scrollbarColor: '#8B5A2B transparent' }}>
            {!allianceId && activeTab === 'alliance' ? (
               <div className="text-center text-gray-500 italic mt-10">You are not in an alliance.</div>
            ) : messages.length === 0 ? (
               <div className="text-center text-gray-500 italic mt-10">No messages yet.</div>
            ) : (
               messages.map(msg => (
                  <div key={msg.id} className="break-words">
                     <span className={`font-bold mr-1 ${msg.senderUid === uid ? 'text-[#e3bd32]' : 'text-[#8B5A2B]'}`}>
                        [{msg.senderName}]:
                     </span>
                     <span className="text-gray-200">
                        {msg.text}
                     </span>
                  </div>
               ))
            )}
            <div ref={messagesEndRef} />
         </div>

         {/* Input Area */}
         <form onSubmit={handleSend} className="p-2 border-t border-[#8B5A2B] bg-black/40 flex gap-2">
            <input 
               type="text" 
               maxLength={150}
               value={inputText}
               onChange={e => setInputText(e.target.value)}
               placeholder={uid.startsWith('guest-') ? "Log in to chat" : "Type a message..."}
               disabled={uid.startsWith('guest-') || (activeTab === 'alliance' && !allianceId)}
               className="flex-1 bg-transparent text-white text-sm outline-none placeholder-gray-600"
            />
            <button 
               type="submit"
               disabled={!inputText.trim() || uid.startsWith('guest-') || (activeTab === 'alliance' && !allianceId)}
               className="text-[#e3bd32] font-bold hover:text-white disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
            >
               Send
            </button>
         </form>
         
      </div>
   );
}
