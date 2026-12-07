import { Platform } from 'react-native';

const { Fingerprint = '', Model = '', Brand = '' } = Platform.constants;
export const usesSampleDocuments = Platform.OS === 'android' && (
  /^google\/sdk_gphone/i.test(Fingerprint) ||
  /sdk_gphone|android sdk built for|emulator/i.test(Model) ||
  (Brand === 'generic' && /^generic/i.test(Fingerprint))
);

const API_URL = 'https://bankdevsmart-e9bfb68d.easyhost.fun/api';

export const confirmationPageUrl = path => API_URL.replace(/\/api$/, '') + path;

export const DOCUMENT_FIELDS = {
  'Foto KTP': 'ktp',
  'Foto selfie': 'selfie',
  'Dokumen penghasilan': 'income',
};

export async function bankApi(path, { token, body, method = 'GET' } = {}) {
  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { method, headers, body });
  } catch {
    throw new Error('Backend BankDevSmart tidak dapat dihubungi.');
  }
  if (response.status === 204) return;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      response.status === 401 ? 'Sesi berakhir. Silakan masuk kembali.'
        : response.status === 422 ? Object.values(data?.errors ?? {})[0]?.[0] ?? 'Periksa kembali data pengajuan.'
          : 'Server belum bisa memproses permintaan. Coba lagi.',
    );
    error.status = response.status;
    error.fields = data?.errors;
    throw error;
  }
  return data;
}

export function applicationPayload({ submissionId, product, flow, stages, values }) {
  const payload = new FormData();
  const form = {};
  stages.forEach(({ id, fields }) => {
    fields.forEach(([label, type]) => {
      const value = values[`${id}.${label}`];
      if (!value) return;
      if (type === 'upload') {
        if (!usesSampleDocuments) {
          payload.append(DOCUMENT_FIELDS[label], { uri: value.uri, name: value.name, type: value.type });
        }
      } else {
        (form[id] ??= {})[label] = value.trim();
      }
    });
  });
  payload.append('submission_id', submissionId);
  payload.append('product_id', String(product.id));
  payload.append('flow', flow);
  payload.append('form', JSON.stringify(form));
  if (usesSampleDocuments) payload.append('sample_documents', '1');
  return payload;
}
