import { createRouter, createWebHistory } from 'vue-router';
import { tools } from '../config/tools';
import HomeView from '../views/HomeView.vue';
import ToolView from '../views/ToolView.vue';

const DEFAULT_TITLE = 'FlipFile — 免费在线文件转换工具';
const DEFAULT_DESC =
  'FlipFile 免费在线文件转换工具：PDF 转 Word、图片格式互转、图片压缩、PDF 压缩。打开即用，无需注册，转换完成后自动删除文件。';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: DEFAULT_TITLE, description: DEFAULT_DESC },
    },
    // 每个工具一个独立 SEO 落地页
    ...tools.map((tool) => ({
      path: tool.path,
      name: tool.key,
      component: ToolView,
      meta: {
        title: `${tool.title} - FlipFile`,
        description: tool.description,
        toolKey: tool.key,
      },
    })),
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

// SEO：路由切换时更新 title 与 meta description
router.afterEach((to) => {
  document.title = (to.meta.title as string | undefined) ?? DEFAULT_TITLE;
  const description = (to.meta.description as string | undefined) ?? DEFAULT_DESC;
  let tag = document.querySelector('meta[name="description"]');
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', 'description');
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', description);
  window.scrollTo(0, 0);
});

export default router;
