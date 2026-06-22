import { useEffect, useRef, useCallback } from 'react';


const useWebSocket = (onMessage) => {
  const wsRef               = useRef(null);
  const reconnectTimeout    = useRef(null);
  const onMessageRef        = useRef(onMessage);
  const reconnectAttempts   = useRef(0);
  const MAX_RECONNECT_DELAY = 30000;

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl    = `${protocol}//${window.location.host}/ws/news`;

    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
      reconnectAttempts.current = 0;
    };

    wsRef.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type !== 'PONG' && onMessageRef.current) {
          onMessageRef.current(data);
        }
      } catch {
      }
    };

    wsRef.current.onclose = () => {
      const delay = Math.min(
        1000 * Math.pow(2, reconnectAttempts.current),
        MAX_RECONNECT_DELAY
      );
      reconnectAttempts.current += 1;
      reconnectTimeout.current = setTimeout(connect, delay);
    };

    wsRef.current.onerror = () => {
      wsRef.current?.close();
    };
  }, []);

  useEffect(() => {
    connect();

    const pingInterval = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'PING' }));
      }
    }, 30000);

    return () => {
      clearInterval(pingInterval);
      clearTimeout(reconnectTimeout.current);
      wsRef.current?.close();
    };
  }, [connect]);
};

export default useWebSocket;
