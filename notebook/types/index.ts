// 笔记标签类型
export type Tag = 'idea' | 'note' | 'memo'

// 笔记重要性分类
export type Category = 'important' | 'normal'

// 笔记数据结构
export interface Note {
  id: string
  user_id: string
  raw_text: string
  title: string
  summary: string
  category: Category
  tag: Tag
  completed: boolean
  created_at: string
  updated_at: string
}

// 创建笔记请求
export interface CreateNoteRequest {
  rawText: string
  tag: Tag
}

// 创建笔记响应
export interface CreateNoteResponse {
  id: string
  title: string
  summary: string
  category: Category
  tag: Tag
}

// AI 总结请求
export interface AISummarizeRequest {
  text: string
}

// AI 总结响应
export interface AISummarizeResponse {
  title: string
  summary: string
  isImportant: boolean
}

// 更新笔记请求
export interface UpdateNoteRequest {
  tag?: Tag
  completed?: boolean
}

// 筛选参数
export interface FilterParams {
  tag?: Tag | 'all'
  time?: 'today' | 'week' | 'month' | 'year' | 'all'
  important?: boolean
}

// 标签配置
export interface TagConfig {
  value: Tag
  label: string
  color: string
  bgColor: string
}

// 标签配置列表
export const TAG_CONFIGS: TagConfig[] = [
  {
    value: 'idea',
    label: '感想',
    color: '#b85a2c',
    bgColor: 'bg-idea',
  },
  {
    value: 'note',
    label: '记事',
    color: '#2a7f7f',
    bgColor: 'bg-note',
  },
  {
    value: 'memo',
    label: '备忘',
    color: '#c84b31',
    bgColor: 'bg-memo',
  },
]

// 获取标签配置
export function getTagConfig(tag: Tag): TagConfig {
  return TAG_CONFIGS.find((c) => c.value === tag) || TAG_CONFIGS[0]
}
