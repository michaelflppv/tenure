import { getAccessToken } from '../lib/token';
import { API_BASE_URL } from '../config';

const BASE_URL = API_BASE_URL;

export const uploadFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${getAccessToken()}` },
    body: formData,
  });

  if (!response.ok) throw new Error('File upload failed');

  const { data } = await response.json();
  return data.url as string;
};
