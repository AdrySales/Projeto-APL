import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { App } from './App';
import { ToastProvider } from './components/ui/Toast';
import { setMediaSink, setUnauthorizedHandler } from './lib/api';
import { queryClient } from './lib/queryClient';
import { ME_KEY } from './hooks/useAuth';
import { seedMedia } from './hooks/useMedia';
import { setupZodMessages } from './lib/zodPt';
import './styles/index.css';

setupZodMessages();

// Sessão expirada em qualquer chamada: limpa o usuário → <RequireAuth> leva para /login.
setUnauthorizedHandler(() => queryClient.setQueryData(ME_KEY, null));
// Imagens expandidas nas respostas alimentam o cache das pré-visualizações.
setMediaSink((media) => seedMedia(queryClient, media));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <App />
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);
