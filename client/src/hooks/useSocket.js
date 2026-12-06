import { useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

const getSocketUrl = () => {
  const apiUrl = import.meta.env.VITE_API_URL || 'https://nexora-cnnn.onrender.com/api';
  return apiUrl.replace(/\/api\/?$/, '');
};

export const useSocket = () => {
  const { token } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketUrl = useMemo(getSocketUrl, []);

  useEffect(() => {
    if (!token) return undefined;

    const socket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;
    socket.on('connect', () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [socketUrl, token]);

  return { socket: socketRef.current, isConnected };
};

export default useSocket;
