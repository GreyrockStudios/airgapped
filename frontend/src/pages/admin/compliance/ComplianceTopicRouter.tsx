import { useParams } from 'react-router-dom';
import ComplianceTopicPage from './ComplianceTopicPage';
import { getTopicConfig } from './configs';
import { AdminEmptyState } from '../../../components/admin/AdminShared';

/**
 * Single dispatcher page that renders the right topic based on URL params.
 * URL pattern: /admin/compliance/{category}/{topic}
 * Special: /admin/compliance/{category} (no topic) → renders the "default" topic for that category.
 */
export default function ComplianceTopicRouter() {
  const params = useParams();
  const category = params.category || '';
  const topic = params.topic || 'default';

  const path = `${category}/${topic}`;
  let config = getTopicConfig(path);

  // Try without topic if not found
  if (!config && category) {
    config = getTopicConfig(`${category}/default`);
  }

  if (!config) {
    return (
      <div className="space-y-6">
        <AdminEmptyState
          title={`Compliance topic not found: ${path}`}
          description="This topic has not been configured yet. Please contact your compliance administrator."
          icon="fa-exclamation-circle"
        />
      </div>
    );
  }

  return <ComplianceTopicPage config={config} />;
}
