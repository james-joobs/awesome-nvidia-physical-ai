import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { slug } from 'github-slugger'
import { defineConfig, type DefaultTheme } from 'vitepress'

const REPO_URL = 'https://github.com/james-joobs/awesome-nvidia-physical-ai'

// Written by scripts/build-site.mjs before every dev or build run.
const sidebar: Record<'en' | 'ko', DefaultTheme.SidebarItem[]> = JSON.parse(
  readFileSync(fileURLToPath(new URL('./generated/sidebar.json', import.meta.url)), 'utf8'),
)

// VitePress serializes this function into the client bundle, so it cannot reference
// anything outside its own body.
const editLinkPattern = ({ filePath }: { filePath: string }) => {
  // Map the generated page back to the Markdown file that is edited on GitHub.
  const ko = filePath.startsWith('ko/')
  const page = ko ? filePath.slice(3) : filePath
  const source =
    page === 'index.md'
      ? ko
        ? 'README.ko.md'
        : 'README.md'
      : page.replace(/^docs\//, `docs/${ko ? 'ko' : 'en'}/`)
  return `https://github.com/james-joobs/awesome-nvidia-physical-ai/edit/main/${source}`
}

export default defineConfig({
  // GitHub Pages serves a project site under /<repository>/.
  base: process.env.SITE_BASE ?? '/awesome-nvidia-physical-ai/',
  title: 'Awesome NVIDIA Physical AI',
  cleanUrls: true,
  // Markdown that ships alongside the copied assets is not a site page.
  srcExclude: ['assets/**'],

  markdown: {
    // Keep heading anchors identical to GitHub's so in-page links in the README work unchanged.
    anchor: { slugify: slug },
    config(md) {
      const fence = md.renderer.rules.fence!
      md.renderer.rules.fence = (tokens, idx, ...rest) => {
        const token = tokens[idx]
        if (token.info.trim() === 'mermaid') {
          return `<MermaidDiagram code="${encodeURIComponent(token.content)}" />\n`
        }
        return fence(tokens, idx, ...rest)
      }
    },
  },

  themeConfig: {
    socialLinks: [{ icon: 'github', link: REPO_URL }],
    search: {
      provider: 'local',
      options: {
        locales: {
          ko: {
            translations: {
              button: { buttonText: '검색', buttonAriaLabel: '검색' },
              modal: {
                noResultsText: '결과를 찾을 수 없습니다',
                resetButtonTitle: '검색어 지우기',
                footer: { selectText: '선택', navigateText: '이동', closeText: '닫기' },
              },
            },
          },
        },
      },
    },
  },

  locales: {
    root: {
      label: 'English',
      lang: 'en',
      description:
        'An independent community guide to NVIDIA Physical AI: simulation, robotics, autonomous driving, and the data and 3D assets they share.',
      themeConfig: {
        nav: [
          { text: 'Catalog', link: '/' },
          { text: 'Walkthroughs', link: '/docs/workflows/isaac-sim-first-cube' },
          { text: 'Releases', link: `${REPO_URL}/releases` },
        ],
        sidebar: sidebar.en,
        outline: { level: [2, 3] },
        editLink: { pattern: editLinkPattern, text: 'Edit this page on GitHub' },
      },
    },
    ko: {
      label: '한국어',
      lang: 'ko',
      description:
        'NVIDIA Physical AI 독립 커뮤니티 가이드. 시뮬레이션, 로보틱스, 자율주행과 이들이 공유하는 데이터·3D 에셋을 다룹니다.',
      themeConfig: {
        nav: [
          { text: '카탈로그', link: '/ko/' },
          { text: '워크스루', link: '/ko/docs/workflows/isaac-sim-first-cube' },
          { text: '릴리스', link: `${REPO_URL}/releases` },
        ],
        sidebar: sidebar.ko,
        outline: { level: [2, 3], label: '이 페이지에서' },
        editLink: { pattern: editLinkPattern, text: 'GitHub에서 이 페이지 수정' },
        docFooter: { prev: '이전', next: '다음' },
        returnToTopLabel: '맨 위로',
        sidebarMenuLabel: '메뉴',
        darkModeSwitchLabel: '화면 모드',
        lightModeSwitchTitle: '라이트 모드로 전환',
        darkModeSwitchTitle: '다크 모드로 전환',
        langMenuLabel: '언어 변경',
      },
    },
  },
})
