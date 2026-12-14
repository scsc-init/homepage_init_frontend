export const readError = async (res: Response) => {
  const base = `HTTP ${res.status}`;
  const ct = res.headers.get('content-type') || '';
  try {
    if (ct.includes('application/json')) {
      const body = await res.json();
      const detail = body?.detail ?? body?.message ?? body?.error;
      return detail ? `${base} - ${detail}` : `${base} - ${JSON.stringify(body)}`;
    }
    const text = await res.text();
    return text ? `${base} - ${text}` : base;
  } catch {
    return base;
  }
};

/** 실패 응답 본문의 `detail` 문자열만 꺼냅니다. 없거나 JSON이 아니면 undefined. */
export const readErrorDetail = async (res: Response): Promise<string | undefined> => {
  const body = (await res.json().catch(() => null)) as { detail?: unknown } | null;
  return typeof body?.detail === 'string' && body.detail ? body.detail : undefined;
};
