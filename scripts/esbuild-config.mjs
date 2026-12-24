import fs from 'node:fs';
import path from 'node:path';

export function createHeroWrapperPlugin(rootDir) {
  const heroPath = path.resolve(rootDir, 'hero.jsx');
  return {
    name: 'wrap-untouched-hero',
    setup(build) {
      build.onLoad({ filter: /hero\.jsx$/ }, async (args) => {
        if (path.resolve(args.path) !== heroPath) return null;
        const source = await fs.promises.readFile(args.path, 'utf8');
        const withoutMount = source.replace(
          /createRoot\s*\([\s\S]*?\)\s*\.render\s*\([\s\S]*?\)\s*;?/m,
          ''
        );
        return {
          contents: `${withoutMount}\nexport default Hero;\n`,
          loader: 'jsx',
        };
      });
    },
  };
}
