import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  ErrorAlert,
  FormField,
  LinkButton,
  LoadingState,
  PageHeader,
  Select,
  TextInput,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService } from '@/shared/services/accessService';

const statusOptions = [
  { value: 'Rascunho', label: 'Rascunho' },
  { value: 'Validado', label: 'Validado' },
  { value: 'Publicado', label: 'Publicado' },
  { value: 'Desativado', label: 'Desativado' },
];

export function HelpdeskFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [purpose, setPurpose] = useState('');
  const [status, setStatus] = useState('Rascunho');
  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);

  useDocumentTitle(isEdit ? 'Configurar Helpdesk' : 'Criar Helpdesk');

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    operationalSystemService
      .get(id)
      .then((system) => {
        if (!active) return;
        setName(system.name);
        setCode(system.code);
        setDescription(system.description ?? '');
        setPurpose(system.purpose ?? '');
        setStatus(system.status);
      })
      .catch((cause) => {
        if (active) setError(cause);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      if (id) {
        await operationalSystemService.update(id, {
          name: name.trim(),
          code: code.trim().toLowerCase(),
          description: description.trim(),
          purpose: purpose.trim(),
          status,
        });
        navigate('/helpdesks');
      } else {
        const created = await operationalSystemService.create({
          name: name.trim(),
          code: code.trim().toLowerCase(),
          description: description.trim(),
          purpose: purpose.trim(),
        });
        navigate(`/helpdesks/${created.id}`, { replace: true });
      }
    } catch (cause) {
      setError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Configurações"
          title="Configurar Helpdesk"
          description="Carregando os dados do Helpdesk..."
        />
        <Card>
          <LoadingState message="Carregando Helpdesk..." />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title={isEdit ? 'Configurar Helpdesk' : 'Criar Helpdesk'}
        description={
          isEdit
            ? 'Edite os dados e o estado do Helpdesk. Um Helpdesk só pode ser validado ou publicado com a finalidade preenchida.'
            : 'Um novo Helpdesk nasce como Rascunho. Depois de criado, você pode configurá-lo e publicá-lo.'
        }
        actions={
          <LinkButton to="/helpdesks" variant="secondary">
            Voltar
          </LinkButton>
        }
      />

      {error ? <ErrorAlert title="Não foi possível salvar o Helpdesk" error={error} /> : null}

      <Card>
        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="Nome do Helpdesk" required>
            <TextInput
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={160}
              required
            />
          </FormField>

          <FormField
            label="Código"
            hint="Letras minúsculas, números e hífen. Ex.: atendimento-suporte."
            required
          >
            <TextInput
              value={code}
              onChange={(event) => setCode(event.target.value.toLowerCase())}
              pattern="^[a-z0-9][a-z0-9-]*$"
              maxLength={64}
              placeholder="atendimento-suporte"
              required
            />
          </FormField>

          <FormField label="Descrição">
            <TextInput
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              placeholder="Descrição opcional do sistema"
            />
          </FormField>

          <FormField
            label="Finalidade"
            hint="Obrigatória para validar ou publicar o Helpdesk."
          >
            <TextInput
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
              maxLength={500}
              placeholder="Ex.: suporte ao sistema de previdência"
            />
          </FormField>

          <FormField
            label="Status"
            hint={
              isEdit
                ? 'Rascunho → Validado → Publicado; Desativado interrompe a operação.'
                : 'O Helpdesk é criado como Rascunho.'
            }
          >
            <Select
              options={statusOptions}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              disabled={!isEdit}
              required
            />
          </FormField>

          <div className="form-actions">
            <Button type="submit" isLoading={isSaving}>
              {isEdit ? 'Salvar alterações' : 'Criar Helpdesk'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/helpdesks')}
              disabled={isSaving}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
