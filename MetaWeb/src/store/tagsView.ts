// ================================================================
// store/tagsView.ts —— 多标签页状态管理
// 记录当前打开的页面标签，支持添加、移除、切换
// ================================================================

import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Tag {
  path: string
  title: string
}

export const useTagsViewStore = defineStore('tagsView', () => {
  // 当前打开的标签列表
  const tags = ref<Tag[]>([
    // 默认首页
    { path: '/system/user', title: '我的工作台' },
  ])

  /** 添加一个标签（已存在则不重复添加） */
  function addTag(tag: Tag) {
    if (!tag.path || !tag.title) return
    const exists = tags.value.some((t) => t.path === tag.path)
    if (!exists) {
      tags.value.push({ path: tag.path, title: tag.title })
    } else {
      // 如果标题变了，更新标题
      const existing = tags.value.find((t) => t.path === tag.path)
      if (existing && existing.title !== tag.title) {
        existing.title = tag.title
      }
    }
  }

  /** 移除一个标签 */
  function removeTag(path: string) {
    const idx = tags.value.findIndex((t) => t.path === path)
    if (idx > -1) {
      tags.value.splice(idx, 1)
    }
  }

  /** 清空所有标签（保留首页） */
  function clearAll() {
    tags.value = [{ path: '/system/user', title: '我的工作台' }]
  }

  return { tags, addTag, removeTag, clearAll }
})
