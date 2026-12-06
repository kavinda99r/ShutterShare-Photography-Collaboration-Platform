import { Alert } from '@mui/material';
import { Link } from 'react-router-dom';

export default function BackendNotice() {
  return (
    <Alert severity="info" className="preview-notice">
      <p>UI preview only. Accounts, uploads, bookings, and other data actions are unavailable.</p>
      <div className="preview-links">
        <Link to="/client-dashboard">Preview client dashboard</Link>
        <Link to="/photographer-dashboard">Preview photographer dashboard</Link>
      </div>
    </Alert>
  );
}
