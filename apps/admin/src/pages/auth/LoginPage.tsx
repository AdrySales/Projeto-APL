import { Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema } from '@apl/shared';
import { useLogin, useMe } from '../../hooks/useAuth';
import { ApiError, errorMessage } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { TextInput } from '../../components/ui/Field';
import { Icon } from '../../components/ui/Icon';
import { LoadingBlock } from '../../components/ui/Spinner';
import { Seal } from '../../layouts/AdminLayout';

export function LoginPage() {
  const me = useMe();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  if (me.isPending) {
    return (
      <div className="fullscreen-center">
        <LoadingBlock />
      </div>
    );
  }
  if (me.data) return <Navigate to={from || '/'} replace />;

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, { onSuccess: () => void navigate(from && from !== '/login' ? from : '/', { replace: true }) }),
  );

  const loginError = login.error
    ? login.error instanceof ApiError && login.error.status === 401
      ? 'E-mail ou senha incorretos.'
      : errorMessage(login.error)
    : null;

  return (
    <div className="login">
      <div className="login__panel">
        <div className="login__brand">
          <Seal size={64} />
          <h1 className="login__title">Configurador</h1>
          <p className="login__sub">Academia Palmarense de Letras</p>
        </div>

        <form className="login__form stack" onSubmit={onSubmit} noValidate>
          {from && !loginError && (
            <p className="alert alert--info">
              <Icon name="info" size={18} /> Entre com seu e-mail e senha para continuar.
            </p>
          )}
          {loginError && (
            <p className="alert alert--error" role="alert">
              <Icon name="alert" size={18} /> {loginError}
            </p>
          )}
          <TextInput label="E-mail" type="email" autoComplete="username" autoFocus error={errors.email?.message} {...register('email')} />
          <TextInput label="Senha" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />
          <Button type="submit" variant="primary" loading={login.isPending} className="btn--block">
            Entrar
          </Button>
        </form>
        <p className="login__foot">Esqueceu a senha? Peça ao responsável técnico para redefini-la.</p>
      </div>
    </div>
  );
}
