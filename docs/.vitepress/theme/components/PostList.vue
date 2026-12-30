<script setup lang="ts">
import { computed, ref } from 'vue'
import { data as posts } from '../../posts.data'

const props = defineProps<{
  limit?: number
  showFilter?: boolean
}>()

const activeCat = ref('全部')

const categories = computed(() => {
  const set = new Set<string>(['全部'])
  for (const p of posts) set.add(p.category)
  return Array.from(set)
})

const filtered = computed(() => {
  const list = activeCat.value === '全部'
    ? posts
    : posts.filter((p) => p.category === activeCat.value)
  return props.limit ? list.slice(0, props.limit) : list
})
</script>

<template>
  <div class="post-list-wrap">
    <div v-if="showFilter && categories.length > 1" class="cat-bar">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        class="cat-pill"
        :class="{ active: activeCat === cat }"
        @click="activeCat = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="post-grid">
      <a v-for="post in filtered" :key="post.url" :href="post.url" class="post-card">
        <div class="post-meta">
          <span class="post-cat">{{ post.category }}</span>
          <span class="post-date">{{ post.date }}</span>
        </div>
        <h3 class="post-title">{{ post.title }}</h3>
        <p v-if="post.summary" class="post-summary">{{ post.summary }}</p>
        <div v-if="post.tags.length" class="post-tags">
          <span v-for="t in post.tags" :key="t" class="post-tag">#{{ t }}</span>
        </div>
      </a>
    </div>
  </div>
</template>

<style scoped>
.post-list-wrap {
  margin: 18px 0 32px;
}
.cat-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}
.cat-pill {
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition: all 0.18s ease;
}
.cat-pill:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.cat-pill.active {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #ffffff;
}
.post-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}
.post-card {
  display: block;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  text-decoration: none !important;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}
.post-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
}
.post-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 12px;
}
.post-cat {
  padding: 2px 9px;
  border-radius: 6px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.post-date {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
}
.post-title {
  margin: 0 0 8px !important;
  font-size: 17px !important;
  font-weight: 700;
  color: var(--vp-c-text-1);
  line-height: 1.45;
  border: none !important;
  padding: 0 !important;
}
.post-summary {
  margin: 0 0 10px !important;
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.6;
}
.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.post-tag {
  font-size: 12px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  padding: 1px 8px;
  border-radius: 999px;
}
</style>
