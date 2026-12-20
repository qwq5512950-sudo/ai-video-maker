import { isSupabaseConfigured, isValidVideoUrl, supabase } from '../lib/supabase';
import type { VideoRequestStatus } from '../types';

export type StudioExecutionMode = 'demo' | 'provider';

export type EdgeMessageCode =
  | 'DEMO_MODE_NO_REAL_VIDEO'
  | 'PROVIDER_NOT_CONFIGURED'
  | 'EDGE_FUNCTION_NOT_DEPLOYED'
  | 'PROVIDER_ADAPTER_PENDING'
  | 'AUTH_REQUIRED'
  | 'VIDEO_GENERATION_FAILED'
  | 'PROVIDER_STATUS_FAILED'
  | 'PROVIDER_ERROR'
  | 'FREE_PLAN_DURATION_LIMIT';

export interface EdgeDispatchResult {
  ok: boolean;
  mode: StudioExecutionMode;
  providerConnected: boolean;
  status: VideoRequestStatus;
  messageCode: EdgeMessageCode;
  providerName?: string | null;
  providerJobId?: string | null;
  outputVideoUrl?: string | null;
  providerMessage?: string | null;
  providerHttpStatus?: number | null;
  providerCode?: string | null;
}

function isLocalDemoUser(userId: string): boolean {
  return userId.startsWith('user-');
}

export const edgeVideoService = {
  async dispatchVideoRequest(params: {
    requestId: string;
    userId: string;
    mode: StudioExecutionMode;
    action?: 'dispatch' | 'status';
  }): Promise<EdgeDispatchResult> {
    // Free Demo Mode or local workspace: never calls any paid AI API or fakes real video generation
    if (
      params.mode === 'demo' ||
      isLocalDemoUser(params.userId) ||
      !isSupabaseConfigured ||
      !supabase
    ) {
      return {
        ok: true,
        mode: 'demo',
        providerConnected: false,
        status: 'saved',
        messageCode: 'DEMO_MODE_NO_REAL_VIDEO',
        providerName: null,
        providerJobId: null,
        outputVideoUrl: null,
      };
    }

    try {
      const { data, error } = await supabase.functions.invoke('generate-video', {
        body: {
          requestId: params.requestId,
          action: params.action ?? 'dispatch',
          mode: params.mode,
        },
      });

      let payload = (data ?? {}) as Partial<EdgeDispatchResult> & {
        errorCode?: string;
        providerMessage?: string;
        providerHttpStatus?: number;
        providerCode?: string;
      };

      if (error) {
        // Supabase returns non-2xx Edge Function responses as FunctionsHttpError.
        // Read its JSON body so provider failures are not mislabeled as deployment failures.
        let errorBody: Record<string, unknown> = {};
        const context = (error as { context?: unknown }).context;
        if (context && typeof context === 'object' && 'clone' in context) {
          try {
            const response = (context as { clone: () => { json: () => Promise<unknown> } }).clone();
            const parsed = await response.json();
            if (parsed && typeof parsed === 'object') {
              errorBody = parsed as Record<string, unknown>;
            }
          } catch {
            // Fall back to the HTTP status/message when the response has no JSON body.
          }
        }

        const msg = (error.message ?? '').toLowerCase();
        const providerErrorCode =
          typeof errorBody.errorCode === 'string' ? errorBody.errorCode : undefined;
        const httpStatus =
          typeof context === 'object' && context !== null && 'status' in context &&
          typeof (context as { status?: unknown }).status === 'number'
            ? (context as { status: number }).status
            : null;
        const authFailure =
          httpStatus === 401 || httpStatus === 403 ||
          msg.includes('401') || msg.includes('unauthorized') || msg.includes('jwt');

        return {
          ok: false,
          mode: params.mode,
          providerConnected: false,
          status: 'failed',
          messageCode: authFailure
            ? 'AUTH_REQUIRED'
            : providerErrorCode === 'VIDEO_GENERATION_FAILED'
              ? 'VIDEO_GENERATION_FAILED'
              : providerErrorCode === 'PROVIDER_NOT_CONFIGURED'
                ? 'PROVIDER_NOT_CONFIGURED'
                : providerErrorCode === 'FREE_PLAN_DURATION_LIMIT'
                  ? 'FREE_PLAN_DURATION_LIMIT'
                  : providerErrorCode === 'PROVIDER_STATUS_FAILED'
                    ? 'PROVIDER_STATUS_FAILED'
                    : 'PROVIDER_ERROR',
          providerName: typeof errorBody.providerName === 'string' ? errorBody.providerName : null,
          providerJobId: typeof errorBody.providerJobId === 'string' ? errorBody.providerJobId : null,
          outputVideoUrl: null,
          providerMessage:
            typeof errorBody.providerMessage === 'string'
              ? errorBody.providerMessage
              : typeof errorBody.message === 'string'
                ? errorBody.message
                : error.message ?? 'Edge Function request failed',
          providerHttpStatus: httpStatus,
          providerCode: typeof errorBody.providerCode === 'string' ? errorBody.providerCode : null,
        };
      }
      if (payload.errorCode === 'AUTH_REQUIRED') {
        return {
          ok: false,
          mode: params.mode,
          providerConnected: false,
          status: 'saved',
          messageCode: 'AUTH_REQUIRED',
          providerName: null,
          providerJobId: null,
          outputVideoUrl: null,
        };
      }

      const mappedMessageCode: EdgeMessageCode =
        payload.errorCode === 'PROVIDER_NOT_CONFIGURED'
          ? 'PROVIDER_NOT_CONFIGURED'
          : payload.errorCode === 'VIDEO_GENERATION_FAILED'
            ? 'VIDEO_GENERATION_FAILED'
            : payload.errorCode === 'PROVIDER_STATUS_FAILED'
              ? 'PROVIDER_STATUS_FAILED'
              : payload.errorCode === 'FREE_PLAN_DURATION_LIMIT'
                ? 'FREE_PLAN_DURATION_LIMIT'
                : payload.errorCode === 'PROJECT_NOT_FOUND'
                ? 'PROVIDER_ERROR'
                : payload.errorCode
                  ? 'PROVIDER_ERROR'
                  : payload.messageCode === 'PROVIDER_NOT_CONFIGURED' ||
                      payload.messageCode === 'EDGE_FUNCTION_NOT_DEPLOYED' ||
                      payload.messageCode === 'PROVIDER_ADAPTER_PENDING'
                    ? payload.messageCode
                    : 'DEMO_MODE_NO_REAL_VIDEO';

      const safeStatus: VideoRequestStatus =
        payload.status === 'processing' ||
        payload.status === 'completed' ||
        payload.status === 'failed'
          ? payload.status
          : 'saved';

      return {
        ok: Boolean(payload.ok ?? true),
        mode: payload.mode === 'provider' ? 'provider' : params.mode,
        providerConnected: Boolean(payload.providerConnected ?? (params.mode === 'provider' && Boolean(payload.ok))),
        status: safeStatus,
        messageCode: mappedMessageCode,
        providerName: typeof payload.providerName === 'string' ? payload.providerName : null,
        providerJobId: typeof payload.providerJobId === 'string' ? payload.providerJobId : null,
        outputVideoUrl: isValidVideoUrl(payload.outputVideoUrl)
          ? payload.outputVideoUrl.trim()
          : null,
      };
    } catch {
      return {
        ok: false,
        mode: params.mode,
        providerConnected: false,
        status: 'saved',
        messageCode: 'EDGE_FUNCTION_NOT_DEPLOYED',
        providerName: null,
        providerJobId: null,
        outputVideoUrl: null,
      };
    }
  },
};
