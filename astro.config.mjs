// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
	site: 'https://docs.jifomail.com',
	integrations: [
		starlight({
			title: 'JifoMail Help Center',
			description: 'Guides for setting up and using JifoMail.',
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/jifomail/webdocs' },
			],
			sidebar: [
				{ label: 'Getting started', autogenerate: { directory: 'getting-started' } },
				{ label: 'Workspace', autogenerate: { directory: 'workspace' } },
				{ label: 'Billing', autogenerate: { directory: 'billing' } },
				{ label: 'Webmail', autogenerate: { directory: 'webmail' } },
				{ label: 'Setup', autogenerate: { directory: 'setup' } },
				{ label: 'Help', autogenerate: { directory: 'help' } },
				{ label: 'Legal', autogenerate: { directory: 'legal' } },
			],
		}),
		sitemap(),
	],
});
