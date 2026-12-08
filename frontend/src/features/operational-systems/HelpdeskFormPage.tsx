import { useParams } from 'react-router-dom';
import { useDocumentTitle } from '@/shared/hooks';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, LinkButton, PageHeader, FormField, TextInput, Select, Button, ErrorAlert } from '@/shared/components';
import { operationalSystemService } from '@/shared/services/accessService';
import type { OperationalSystemView } from '@/shared/types/access';

type FormMode = 'create' | 'edit';

interface UseHelpdeskFormProps {
  initial?: OperationalSystemView;
}

export function HelpdeskFormPage({ initial }: UseHelpdeskFormProps = {}) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [mode, setMode] = useState<FormMode>('create');
  const [name, setName] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');
  const [status, setStatus] = useState<string>('Rascunho');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusOptions, setStatusOptions] = useState<Array<{ value: string; label: string }>>([]);

  // Determinar modo: se há id, é edição; senão, criação
  useEffect(() => {
    const loadStatusOptions = async () => {
      try {
        const options = [
          { value: 'Rascunho', label: 'Rascunho' },
          { value: 'Validado', label: 'Validado' },
          { value: 'Publicado', label: 'Publicado' },
          { value: 'Desativado', label: 'Desativado' },
        ];
        setStatusOptions(options);

        if (id) {
          setMode('edit');
          // Carregar dados do helpdesk existente
          const system = await operationalSystemService.get(id);
          setName(system.name);
          setCode(system.code);
          setDescription(system.description || '');
          setPurpose(system.purpose || '');
          setStatus(system.status);
        } else {
          setMode('create');
          // Sevier initial, usar como base
          if (initial) {
            setName(initial.name || '');
            setCode(initial.code || '');
            setDescription(initial.description || '');
            setPurpose(initial.purpose || '');
            setStatus(initial.status || 'Rascunho');
          }
        }
      } catch (err) {
        setError('Não foi possível carregar as opções.');
        if (!id) setMode('create');
      }
    };

    loadStatusOptions();
  }, [id, initial]);

  const save = async () => {
    setIsSaving(true);
    setError(null);

    try {
      if (mode === 'create') {
        const request = {
          name: name.trim(),
          code: code.trim().toLowerCase(),
          description: description.trim(),
          purpose: purpose.trim(),
        };

        await operationalSystemService.create(request);
        setError(null);
        navigate('/helpdesks');
      } else {
        // Edição - informar e voltar
        setError('Edição de helpdesk não disponível nesta versão - sistema nasce em rascunho.');
        navigate('/helpdesks');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao salvar helpdesk.');
    } finally {
      setIsSaving(false);
    }
  };

  useDocumentTitle(mode === 'create' ? 'Criar Helpdesk' : 'Editar Helpdesk');

  const title = mode === 'create' ? 'Criar meu primeiro Helpdesk' : 'Configurar Helpdesk';

  return (
    <div className="page">
      <PageHeader
        eyebrow={mode === 'create' ? 'Configuração' : 'Configurações'}
        title={title}
        description={mode === 'create'
          ? 'Defina o nome e código do seu sistema Helpdesk.'
          : 'Configure as definições do helpdesk.'}
        actions={
          <LinkButton to="/helpdesks" variant="secondary">
            Voltar
          </LinkButton>
        }
      />

      <Card>
        {error && <ErrorAlert title="Erro" error={error} />}

        <form
          onSubmit={e => {
            e.preventDefault();
            save();
          }}
        >
          <div className="form-grid">
            <FormField label="Nome do Helpdesk">
              <TextInput
                value={name}
                onChange={(e: any) => setName(e.target.value)}
                required
              />
            </FormField>

            <FormField label="Código">
              <TextInput
                value={code}
                onChange={(e: any) => setCode(e.target.value)}
                placeholder="ex.: atendimento-suporte"
                required
              />
            </FormField>

            <FormField label="Descrição">
              <TextInput
                value={description}
                onChange={(e: any) => setDescription(e.target.value)}
                placeholder="Descrição opcional do sistema"
              />
            </FormField>

            <FormField label="Finalidade">
              <TextInput
                value={purpose}
                onChange={(e: any) => setPurpose(e.target.value)}
                placeholder="Finalidade do sistema (ex.: suporte ao SIGEPREV)"
              />
            </FormField>

            <FormField label="Status">
              <Select
                options={statusOptions}
                value={status}
                onChange={(e: any) => setStatus(e.target.value)}
                required
              />
            </FormField>

            <div className="form-actions">
              <Button type="submit" disabled={isSaving} variant={mode === 'create' ? 'primary' : 'secondary'}>
                {isSaving ? 'Salvando...' : mode === 'create' ? 'Criar Helpdesk' : 'Salvar alterações'}
              </Button>
              <Button type="button" onClick={() => navigate('/helpdesks')} variant="secondary" disabled={isSaving}>
                Cancelar
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
}