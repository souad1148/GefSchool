import { getAuthToken } from "./auth";

export type NotificationType = 'info' | 'warning' | 'error' | 'success';

export interface WSNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  timestamp: Date;
}

export class WebSocketManager {
  private ws: WebSocket | null = null;
  private listeners: Set<(notification: WSNotification) => void> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect() {
    const token = getAuthToken();
    if (!token) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws?token=${encodeURIComponent(token)}`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const notification: WSNotification = JSON.parse(event.data);
          this.notifyListeners(notification);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.handleReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  addListener(callback: (notification: WSNotification) => void) {
    this.listeners.add(callback);
  }

  removeListener(callback: (notification: WSNotification) => void) {
    this.listeners.delete(callback);
  }

  private notifyListeners(notification: WSNotification) {
    this.listeners.forEach(callback => callback(notification));
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
        this.connect();
      }, delay);
    }
  }
}

export const wsManager = new WebSocketManager();
