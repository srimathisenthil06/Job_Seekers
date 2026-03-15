interface Props {
  status: string;
}

const statusMap: Record<string, string> = {
  applied: 'status-applied',
  shortlisted: 'status-shortlisted',
  interview: 'status-interview',
  rejected: 'status-rejected',
  selected: 'status-selected',
  open: 'status-applied',
  closed: 'status-rejected',
};

export default function StatusBadge({ status }: Props) {
  return (
    <span className={`status-badge ${statusMap[status] || 'status-applied'}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
