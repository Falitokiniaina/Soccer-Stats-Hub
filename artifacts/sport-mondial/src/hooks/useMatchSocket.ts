import { useEffect, useRef, useCallback } from "react";
import { io as socketIo, type Socket } from "socket.io-client";

export interface MatchResultEvent {
  matchId: number;
  homeScore: number;
  awayScore: number;
  status: string;
  homeTeam: string;
  awayTeam: string;
}

let _sharedSocket: Socket | null = null;
let _refCount = 0;

function acquireSocket(): Socket {
  if (!_sharedSocket) {
    _sharedSocket = socketIo("/", {
      path: "/ws/socket.io",
      transports: ["websocket", "polling"],
      autoConnect: true,
    });
  }
  _refCount++;
  return _sharedSocket;
}

function releaseSocket(): void {
  _refCount--;
  if (_refCount <= 0 && _sharedSocket) {
    _sharedSocket.disconnect();
    _sharedSocket = null;
    _refCount = 0;
  }
}

export function useMatchSocket(onMatchResult: (event: MatchResultEvent) => void) {
  const callbackRef = useRef(onMatchResult);
  callbackRef.current = onMatchResult;

  const stableHandler = useCallback((event: MatchResultEvent) => {
    callbackRef.current(event);
  }, []);

  useEffect(() => {
    const socket = acquireSocket();

    socket.on("match_result", stableHandler);

    return () => {
      socket.off("match_result", stableHandler);
      releaseSocket();
    };
  }, [stableHandler]);
}
