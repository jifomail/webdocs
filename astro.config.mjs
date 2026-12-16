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
				{
					label: 'Getting started',
					items: [{ autogenerate: { directory: 'getting-started' } }],
				},
				{
					label: 'Workspace',
					items: [{ autogenerate: { directory: 'workspace' } }],
				},
				{
					label: 'Billing',
					items: [{ autogenerate: { directory: 'billing' } }],
				},
				{
					label: 'Webmail',
					items: [{ autogenerate: { directory: 'webmail' } }],
				},
				{
					label: 'Setup',
					items: [{ autogenerate: { directory: 'setup' } }],
				},
				{
					label: 'Help',
					items: [{ autogenerate: { directory: 'help' } }],
				},
				{
					label: 'Legal',
					items: [{ autogenerate: { directory: 'legal' } }],
				},
			],
		}),
		sitemap(),
	],
});
