interface EnvAccessor {
  (name: string, defaultValue?: string): string;
}

interface PluginConfig {
  baseUrl: string;
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

export default {
  default: ({ env }: { env: EnvAccessor }): PluginConfig => ({
    baseUrl: env('MAKEPAY_BASE_URL', 'https://www.makecrypto.io'),
    keyId: env('MAKEPAY_KEY_ID', ''),
    keySecret: env('MAKEPAY_KEY_SECRET', ''),
    webhookSecret: env('MAKEPAY_WEBHOOK_SECRET', ''),
  }),
  validator(config: PluginConfig) {
    if (typeof config.baseUrl !== 'string' || config.baseUrl.length === 0) {
      throw new Error('makepay.baseUrl must be configured.');
    }
  },
};
