import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { User } from '../../context/AuthContext';

export function useAdminUsersProvider(user: any) {
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    if (!user) {
      setAllUsers([]);
      return;
    }

    let allUsersUnsubscribe = () => { };
    if (user.role === 'admin') {
      allUsersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
        setAllUsers(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as User));
      }, (error) => {
        console.error('Admin users listener error:', error);
      });
    }

    return () => {
      allUsersUnsubscribe();
    };
  }, [user?.id, user?.role]);

  return { allUsers };
}
