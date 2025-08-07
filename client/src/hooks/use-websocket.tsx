import { createContext, useContext, useEffect, ReactNode } from "react";
import { wsManager, WSNotification } from "@/lib/websocket";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";

interface WebSocketContextType {
  isConnected: boolean;
}

const WebSocketContext = createContext<WebSocketContextType | null>(null);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const handleNotification = (notification: WSNotification) => {
      toast({
        title: notification.title,
        description: notification.message,
        variant: notification.type === 'error' ? 'destructive' : 'default',
      });
    };

    if (isAuthenticated) {
      wsManager.connect();
      wsManager.addListener(handleNotification);
    }

    return () => {
      wsManager.removeListener(handleNotification);
      if (!isAuthenticated) {
        wsManager.disconnect();
      }
    };
  }, [isAuthenticated, toast]);

  return (
    <WebSocketContext.Provider value={{ isConnected: true }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
}
