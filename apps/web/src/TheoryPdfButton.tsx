import {authFetch} from './api';
import {ToolbarIcon} from './ToolbarIcon';
import {useState} from 'react';

export function TheoryPdfButton({topicId, section, releaseId}: {
  topicId: string;
  section: 'core' | 'theory';
  releaseId: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function download() {
    setPending(true);
    setError('');
    try {
      const path = '/api/v1/reports/theory/' + encodeURIComponent(topicId) + '/' + section + '/pdf';
      const response = await authFetch(path + '?' + new URLSearchParams({release_id: releaseId}));
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(typeof body?.detail === 'string' ? body.detail : 'Не удалось скачать PDF конспекта');
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'Crucible_' + topicId + '_' + section + '.pdf';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Не удалось скачать PDF конспекта');
    } finally {
      setPending(false);
    }
  }

  return <div className="theory-pdf-action">
    <button type="button" aria-label={pending ? 'Готовим PDF…' : 'Скачать PDF'} disabled={pending} onClick={() => void download()}>
      <ToolbarIcon name="download"/>{pending ? 'Готовим PDF…' : 'PDF'}
    </button>
    {error && <p className="error" role="alert">{error}</p>}
  </div>;
}
