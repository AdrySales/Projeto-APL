import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { changeEmailSchema, changePasswordSchema } from '@apl/shared';
import { useChangeEmail, useChangePassword, useMe } from '../../hooks/useAuth';
import { ApiError, errorMessage } from '../../lib/api';
import { applyServerErrors } from '../../components/form/serverErrors';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { TextInput } from '../../components/ui/Field';
import { PageHeader } from '../../components/ui/PageHeader';
import { useToast } from '../../components/ui/Toast';

export function AccountPage() {
  const me = useMe();
  return (
    <>
      <PageHeader title="Minha conta" description={me.data ? `Você está conectado como ${me.data.email}.` : undefined} />
      <div className="two-cols">
        <EmailForm currentEmail={me.data?.email ?? ''} />
        <PasswordForm />
      </div>
    </>
  );
}

function EmailForm({ currentEmail }: { currentEmail: string }) {
  const toast = useToast();
  const change = useChangeEmail();
  const { register, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const user = await change.mutateAsync(values);
      reset({ email: '', password: '' });
      toast.success(`E-mail alterado para ${user.email}.`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError('password', { message: 'Senha incorreta.' });
      else applyServerErrors(err, setError);
      toast.error(err instanceof ApiError && err.status === 401 ? 'Senha incorreta.' : errorMessage(err));
    }
  });

  return (
    <Card title="Alterar e-mail" description="O e-mail é usado para entrar no Configurador.">
      <form className="stack" onSubmit={onSubmit} noValidate>
        <TextInput label="E-mail atual" value={currentEmail} readOnly disabled />
        <TextInput label="Novo e-mail" type="email" autoComplete="email" required error={errors.email?.message} {...register('email')} />
        <TextInput
          label="Sua senha"
          type="password"
          autoComplete="current-password"
          required
          help="Por segurança, confirme com a senha atual."
          error={errors.password?.message}
          {...register('password')}
        />
        <div>
          <Button type="submit" variant="primary" icon="check" loading={change.isPending}>
            Alterar e-mail
          </Button>
        </div>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const toast = useToast();
  const change = useChangePassword();
  const { register, handleSubmit, reset, setError, formState } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const { errors } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await change.mutateAsync(values);
      reset();
      toast.success('Senha alterada com sucesso.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setError('currentPassword', { message: 'Senha atual incorreta.' });
      else applyServerErrors(err, setError);
      toast.error(err instanceof ApiError && err.status === 401 ? 'Senha atual incorreta.' : errorMessage(err));
    }
  });

  return (
    <Card title="Alterar senha" description="Use uma senha longa, com pelo menos 10 caracteres.">
      <form className="stack" onSubmit={onSubmit} noValidate>
        <TextInput label="Senha atual" type="password" autoComplete="current-password" required error={errors.currentPassword?.message} {...register('currentPassword')} />
        <TextInput
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          required
          help="Mínimo de 10 caracteres. Dica: uma frase fácil de lembrar funciona bem."
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <TextInput label="Repita a nova senha" type="password" autoComplete="new-password" required error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <div>
          <Button type="submit" variant="primary" icon="check" loading={change.isPending}>
            Alterar senha
          </Button>
        </div>
      </form>
    </Card>
  );
}
