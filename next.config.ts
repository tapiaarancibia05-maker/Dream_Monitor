import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    turbo: {
      rules: {
        '*.handlebars': {
          loaders: ['null-loader'],
          as: '*.js',
        },
        '*.dotprompt': {
          loaders: ['null-loader'],
          as: '*.js',
        },
      },
      resolveAlias: {
        'genkit': './src/ai/_client-shims/empty.ts',
        'dotprompt': './src/ai/_client-shims/empty.ts',
        'handlebars': './src/ai/_client-shims/empty.ts',
      },
    },
  },
  webpack: (config, { isServer }) => {
    // Only apply null-loader for client builds to avoid bundling server-only packages
    if (!isServer) {
      config.module ??= { rules: [] } as any;
      config.module.rules = [
        ...(config.module.rules ?? []),
        {
          test: /handlebars|dotprompt/,
          use: 'null-loader',
        },
      ];

      // Prevent client bundling of genkit/dotprompt by treating them as external-ish
      config.resolve ??= {} as any;
      config.resolve.alias ??= {} as any;
      // Point them to an empty module in client bundles
      config.resolve.alias['genkit'] = require.resolve('./src/ai/_client-shims/empty.ts');
      config.resolve.alias['dotprompt'] = require.resolve('./src/ai/_client-shims/empty.ts');
      config.resolve.alias['handlebars'] = require.resolve('./src/ai/_client-shims/empty.ts');
    }
    // For server builds, treat some packages as externals so webpack won't try to bundle them
    if (isServer) {
      const serverExternals = ['handlebars', 'dotprompt', 'genkit', '@genkit-ai/core'];

      if (Array.isArray(config.externals)) {
        config.externals = [...config.externals, ...serverExternals];
      } else if (typeof config.externals === 'function') {
        // wrap existing function
        const orig = config.externals;
        config.externals = (ctx: any, callback: (err?: any, value?: any) => void) => {
          return (orig as Function)(ctx, (err: any, value: any) => {
            if (err) return callback(err);
            // if value is array, concat; otherwise, return as-is
            if (Array.isArray(value)) {
              return callback(null, [...value, ...serverExternals]);
            }
            return callback(null, value);
          });
        };
      } else if (config.externals) {
        // single value -> convert to array
        config.externals = [config.externals, ...serverExternals];
      } else {
        config.externals = serverExternals;
      }
    }

    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
