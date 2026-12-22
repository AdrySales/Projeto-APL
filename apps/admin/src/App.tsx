import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { AdminLayout } from './layouts/AdminLayout';
import { RequireAuth } from './components/RequireAuth';
import { LoginPage } from './pages/auth/LoginPage';
import { AccountPage } from './pages/auth/AccountPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { PageEditorPage } from './pages/site-pages/PageEditorPage';
import { NewsListPage } from './pages/news/NewsListPage';
import { NewsFormPage } from './pages/news/NewsFormPage';
import { MediaLibraryPage } from './pages/media/MediaLibraryPage';
import { ChairsPage } from './pages/academics/ChairsPage';
import { MembersPage } from './pages/academics/MembersPage';
import { MemberFormPage } from './pages/academics/MemberFormPage';
import { PresidentsPage } from './pages/presidents/PresidentsPage';
import { PresidentFormPage } from './pages/presidents/PresidentFormPage';
import { BoardsPage } from './pages/boards/BoardsPage';
import { BoardFormPage } from './pages/boards/BoardFormPage';
import { InsigniasPage } from './pages/insignias/InsigniasPage';
import { InsigniaFormPage } from './pages/insignias/InsigniaFormPage';
import { TimelinePage } from './pages/timeline/TimelinePage';
import { TimelineFormPage } from './pages/timeline/TimelineFormPage';
import { AlbumsPage } from './pages/albums/AlbumsPage';
import { AlbumFormPage } from './pages/albums/AlbumFormPage';
import { AcervoListPage } from './pages/acervo/AcervoListPage';
import { AcervoFormPage } from './pages/acervo/AcervoFormPage';
import { BooksListPage } from './pages/books/BooksListPage';
import { BookFormPage } from './pages/books/BookFormPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },

      { path: 'noticias', element: <NewsListPage /> },
      { path: 'noticias/nova', element: <NewsFormPage /> },
      { path: 'noticias/:id', element: <NewsFormPage /> },

      { path: 'galeria', element: <AlbumsPage /> },
      { path: 'galeria/novo', element: <AlbumFormPage /> },
      { path: 'galeria/:id', element: <AlbumFormPage /> },

      { path: 'acervo', element: <AcervoListPage /> },
      { path: 'acervo/novo', element: <AcervoFormPage /> },
      { path: 'acervo/:id', element: <AcervoFormPage /> },

      { path: 'antologias', element: <BooksListPage /> },
      { path: 'antologias/novo', element: <BookFormPage /> },
      { path: 'antologias/:id', element: <BookFormPage /> },

      { path: 'midia', element: <MediaLibraryPage /> },

      { path: 'paginas', element: <Navigate to="/paginas/inicio" replace /> },
      { path: 'paginas/:key', element: <PageEditorPage /> },

      { path: 'academicos', element: <Navigate to="/academicos/cadeiras" replace /> },
      { path: 'academicos/cadeiras', element: <ChairsPage /> },
      { path: 'academicos/membros', element: <MembersPage /> },
      { path: 'academicos/membros/novo', element: <MemberFormPage /> },
      { path: 'academicos/membros/:id', element: <MemberFormPage /> },

      { path: 'presidentes', element: <PresidentsPage /> },
      { path: 'presidentes/novo', element: <PresidentFormPage /> },
      { path: 'presidentes/:id', element: <PresidentFormPage /> },

      { path: 'diretorias', element: <BoardsPage /> },
      { path: 'diretorias/nova', element: <BoardFormPage /> },
      { path: 'diretorias/:id', element: <BoardFormPage /> },

      { path: 'insignias', element: <InsigniasPage /> },
      { path: 'insignias/nova', element: <InsigniaFormPage /> },
      { path: 'insignias/:id', element: <InsigniaFormPage /> },

      { path: 'historico', element: <Navigate to="/historico/linha-do-tempo" replace /> },
      { path: 'historico/linha-do-tempo', element: <TimelinePage /> },
      { path: 'historico/linha-do-tempo/novo', element: <TimelineFormPage /> },
      { path: 'historico/linha-do-tempo/:id', element: <TimelineFormPage /> },

      { path: 'configuracoes', element: <SettingsPage /> },
      { path: 'minha-conta', element: <AccountPage /> },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
