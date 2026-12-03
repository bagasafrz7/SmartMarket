export const formatRupiah = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined || isNaN(Number(value))) return 'Rp 0';
  return 'Rp ' + Number(value).toLocaleString('id-ID');
};

export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateString: string | null | undefined): string => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getUserRole = (user: any): string => {
  if (!user || !user.role) return '';
  if (typeof user.role === 'string') return user.role;
  if (typeof user.role === 'object' && user.role?.name) return user.role.name;
  return '';
};

