// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';

import alpinejs from '@astrojs/alpinejs';

import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    site: 'https://docs.jifomail.com',
    integrations: [
        starlight({
            title: 'JifoMail Help Center',
            components: {
                SiteTitle: './src/components/DocsSiteTitle.astro',
            },
            description: 'Guides for setting up and using JifoMail.',
            lastUpdated: true,
            editLink: {
                baseUrl: 'https://github.com/jifomail/webdocs/edit/feature/marketing-homepage/',
            },
            social: [
                { icon: 'github', label: 'GitHub', href: 'https://github.com/jifomail/webdocs' },
            ],
            customCss: [
                // Path to your Tailwind base styles:
                './src/styles/global.css',
            ],
            sidebar: [
                { label: 'Getting started', items: [{ autogenerate: { directory: 'getting-started' } }] },
                { label: 'Setup', items: [{ autogenerate: { directory: 'setup' } }] },
                { label: 'Workspace', items: [{ autogenerate: { directory: 'workspace' } }] },
                { label: 'Billing', items: [{ autogenerate: { directory: 'billing' } }] },
                {
                    label: 'Webmail',
                    items: [
                        { label: 'Overview', link: '/webmail/' },
                        {
                            label: 'Mail',
                            items: [
                                { label: 'Overview', link: '/webmail/mail/' },
                                { label: 'Navigate your mailbox', link: '/webmail/mail/navigate-mailbox/' },
                                { label: 'Read and manage messages', link: '/webmail/mail/read-and-manage-messages/' },
                                { label: 'Compose and send email', link: '/webmail/mail/compose-and-send/' },
                                { label: 'Search email', link: '/webmail/mail/search-email/' },
                                { label: 'Folders, labels, and filters', link: '/webmail/mail/folders-labels-and-filters/' },
                            ],
                        },
                        {
                            label: 'Drive',
                            items: [
                                { label: 'Overview', link: '/webmail/drive/' },
                                { label: 'Navigate and manage files', link: '/webmail/drive/manage-files/' },
                                { label: 'Upload, download, and preview files', link: '/webmail/drive/upload-download-preview/' },
                                { label: 'Share files and folders', link: '/webmail/drive/sharing/' },
                                { label: 'Use the Trash', link: '/webmail/drive/trash/' },
                                { label: 'Drive preferences', link: '/webmail/drive/preferences/' },
                            ],
                        },
                        {
                            label: 'Calendar',
                            items: [
                                { label: 'Overview', link: '/webmail/calendar/' },
                                { label: 'Create and manage events', link: '/webmail/calendar/create-and-manage-events/' },
                                { label: 'Invite participants', link: '/webmail/calendar/invite-participants/' },
                                { label: 'Navigate Calendar', link: '/webmail/calendar/navigate-calendar/' },
                            ],
                        },
                        {
                            label: 'Contacts',
                            items: [
                                { label: 'Overview', link: '/webmail/contacts/' },
                                { label: 'Browse and search contacts', link: '/webmail/contacts/browse-and-search-contacts/' },
                                { label: 'Create and edit contacts', link: '/webmail/contacts/create-and-edit-contacts/' },
                            ],
                        },
                        {
                            label: 'Preferences',
                            items: [
                                { label: 'Overview', link: '/webmail/preferences/' },
                                { label: 'Appearance and language', link: '/webmail/preferences/appearance-and-language/' },
                                { label: 'Composing email', link: '/webmail/preferences/composing-email/' },
                                { label: 'Reading and privacy', link: '/webmail/preferences/reading-and-privacy/' },
                                { label: 'Image Proxy', link: '/webmail/preferences/image-proxy-overview/' },
                                { label: 'Configure the image proxy', link: '/webmail/preferences/configure-image-proxy/' },
                                { label: 'Block tracking images', link: '/webmail/preferences/tracking-image-protection/' },
                                { label: 'Review tracking image detections', link: '/webmail/preferences/review-tracking-image-detections/' },
                                { label: 'Vacation responder', link: '/webmail/preferences/vacation-responder/' },
                                { label: 'Account settings and security', link: '/webmail/preferences/account-settings-and-security/' },
                            ],
                        },
                    ],
                },
                { label: 'Help', items: [{ autogenerate: { directory: 'help' } }] },
                {
                    label: 'Legal',
                    items: [
                        { label: 'Overview', link: '/legal/' },
                        { label: 'Terms of Service', link: '/legal/terms-of-service/' },
                        { label: 'Privacy Policy', link: '/legal/privacy/' },
                        { label: 'Billing & Refund Policy', link: '/legal/billing-refund-policy/' },
                        { label: 'Acceptable Use Policy', link: '/legal/acceptable-use-policy/' },
                        { label: 'Data Processing Agreement', link: '/legal/data-processing-agreement/' },
                    ],
                },
            ],
        }), sitemap(), alpinejs()],

    vite: {
        plugins: [tailwindcss()],
    },
});
