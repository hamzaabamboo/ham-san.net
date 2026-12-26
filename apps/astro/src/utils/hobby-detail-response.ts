type HobbyDetailResponseInput = {
  settingsAvailable: boolean;
  documentStatus?: number;
  hasDocument?: boolean;
  childDocumentsUnavailable?: boolean;
};

export const isMissingHobby = (status?: number) =>
  status === 400 || status === 403 || status === 404;

const unavailable = {
  status: 503,
  cacheable: false,
  redirectTo404: false
} as const;

export const getHobbyDetailResponse = ({
  settingsAvailable,
  documentStatus,
  hasDocument = false,
  childDocumentsUnavailable = false
}: HobbyDetailResponseInput) => {
  if (!settingsAvailable) return unavailable;
  if (isMissingHobby(documentStatus)) {
    return { status: 404, cacheable: false, redirectTo404: true } as const;
  }
  if (!documentStatus || documentStatus < 200 || documentStatus >= 300 || !hasDocument) {
    return unavailable;
  }
  if (childDocumentsUnavailable) return unavailable;
  return {
    status: 200,
    cacheable: true,
    redirectTo404: false
  } as const;
};
