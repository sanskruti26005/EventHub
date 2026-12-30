import { create } from 'zustand';
export const useAuth = create(set => ({
 user: JSON.parse(localStorage.getItem('eventhub-user') || 'null'),
 setSession: ({ user, token }) => { localStorage.setItem('eventhub-token', token); localStorage.setItem('eventhub-user', JSON.stringify(user)); set({ user }); },
 logout: () => { localStorage.removeItem('eventhub-token'); localStorage.removeItem('eventhub-user'); set({ user: null }); }
}));
