export interface PaypalWebhookHeaders {
  'paypal-auth-algo': string;
  'paypal-cert-url': string;
  'paypal-transmission-id': string;
  'paypal-transmission-sig': string;
  'paypal-transmission-time': string;
}

export interface PaypalWebhookBody {
  id: string;
  event_type: string;
  resource: {
    id: string;
    supplementary_data?: { related_ids?: { order_id: string } };
    [key: string]: any;
  };
  summary?: string;
  create_time?: string;
  [key: string]: any;
}

export interface PaypalVerifyResponse {
  verification_status: 'SUCCESS' | 'FAILURE';
  [key: string]: any;
}

export interface PaypalAccessTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  app_id: string;
  nonce: string;
}
