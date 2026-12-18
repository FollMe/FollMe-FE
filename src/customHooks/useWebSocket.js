import { useContext } from 'react';
import { WebSocketContext } from '../contexts';

function useWebSocket() {
  const { wsSend, addActions, removeActions, reconnects } = useContext(WebSocketContext);
  return { wsSend, addActions, removeActions, reconnects };
}

export { useWebSocket }
