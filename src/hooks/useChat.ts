import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { ChatMessage } from '@/types/game';

export function useChat(uid: string, allianceId: string | null) {
   const [globalMessages, setGlobalMessages] = useState<ChatMessage[]>([]);
   const [allianceMessages, setAllianceMessages] = useState<ChatMessage[]>([]);

   useEffect(() => {
      const q = query(
         collection(db, 'messages'),
         where('channel', '==', 'global'),
         orderBy('timestamp', 'desc'),
         limit(50)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
         const msgs: ChatMessage[] = [];
         snapshot.forEach(doc => {
            msgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
         });
         setGlobalMessages(msgs.reverse());
      });

      return () => unsubscribe();
   }, []);

   useEffect(() => {
      if (!allianceId) {
         setAllianceMessages([]);
         return;
      }

      const q = query(
         collection(db, 'messages'),
         where('channel', '==', allianceId),
         orderBy('timestamp', 'desc'),
         limit(50)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
         const msgs: ChatMessage[] = [];
         snapshot.forEach(doc => {
            msgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
         });
         setAllianceMessages(msgs.reverse());
      });

      return () => unsubscribe();
   }, [allianceId]);

   const sendMessage = async (text: string, channel: string) => {
      if (!text.trim() || !uid || uid.startsWith('guest-')) return false;

      try {
         await addDoc(collection(db, 'messages'), {
            text: text.trim(),
            senderUid: uid,
            senderName: uid.substring(0, 8), // Basic display name
            channel,
            timestamp: Date.now() // Use client Date.now() for sorting, serverTimestamp can cause latency in UI updates
         });
         return true;
      } catch (e) {
         console.error('Error sending message:', e);
         return false;
      }
   };

   return { globalMessages, allianceMessages, sendMessage };
}
