import { useLocation } from 'wouter';

export const useRoomActions = () => {
  const [, setLocation] = useLocation();

  const createRoom = () => {
    // Generate a 6-character random ID
    const id = Math.random().toString(36).substring(7);
    setLocation(`/whiteboard/${id}`);
  };

  const joinRoom = (id) => {
    if (id.trim()) {
      setLocation(`/whiteboard/${id.trim()}`);
    }
  };

  return { createRoom, joinRoom };
};