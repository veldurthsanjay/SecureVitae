import { useState, useEffect } from 'react';
import { collection, collectionGroup, onSnapshot, query, where, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Message } from '../../context/AuthContext';

const cleanData = (data: any) => {
  const clean: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  });
  return clean;
};

export function useMessagesProvider(user: any) {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    if (!user) {
      setMessages([]);
      return;
    }

    let messagesUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let messagesRef;
      if (user.role === 'admin') {
        messagesRef = collectionGroup(db, 'messages');
      } else if (user.role === 'hr') {
        messagesRef = collection(db, 'users', user.id, 'messages');
      } else {
        messagesRef = query(collectionGroup(db, 'messages'), where('receiverId', '==', user.id));
      }

      messagesUnsubscribe = onSnapshot(
        messagesRef,
        (snapshot) => {
          const loadedMessages = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Message);
          setMessages(loadedMessages.sort((a, b) => b.timestamp.toMillis() - a.timestamp.toMillis()));
        },
        (error) => {
          const ignored = ['permission-denied', 'failed-precondition', 'unimplemented'];
          if (!ignored.includes(error.code) && !error.message?.includes('requires a')) {
            console.error('Messages listener error:', error);
          }
        }
      );
    }

    return () => {
      messagesUnsubscribe();
    };
  }, [user?.id, user?.role]);

  const sendMessage = async (messageData: Omit<Message, 'id' | 'timestamp'>) => {
    if (user) {
      try {
        const hrId = user.role === 'hr' ? user.id : messageData.senderId === user.id ? messageData.receiverId : messageData.senderId;
        
        await addDoc(collection(db, 'users', hrId, 'messages'), cleanData({
          ...messageData,
          timestamp: Timestamp.now()
        }));
      } catch (error) {
        console.error('Error sending message:', error);
        throw error;
      }
    }
  };

  return { messages, sendMessage };
}
