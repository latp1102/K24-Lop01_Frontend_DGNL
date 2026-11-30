import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(() => {});

export default function ToastProvider({ children }) {
  const [message, setMessage] = useState('');
  const showToast = useCallback((text) => setMessage(text), []);

  useEffect(() => {
    if (!message) return undefined;
    const id = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(id);
  }, [message]);

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {message && (
        <div className="toast" data-testid="toast" role="status">
          {message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
