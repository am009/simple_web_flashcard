export const zh = {
  app: {
    title: 'White Flashcards',
    uploadTitle: '上传卡组',
    uploadDescription: '拖放 CSV 文件到这里，或点击选择文件',
    uploadHint: 'CSV 格式：正面,背面',
    library: '我的卡组库',
    noDecks: '还没有卡组。上传一个 CSV 文件开始学习！',
  },
  deck: {
    cards: '张卡片',
    dueCards: '张待复习',
    allCaughtUp: '全部完成！',
    lastStudied: '最后学习',
    never: '从未',
    delete: '删除',
    study: '开始学习',
    confirmDelete: '确定要删除这个卡组吗？',
  },
  study: {
    cardProgress: '卡片 {current} / {total}',
    showAnswer: '显示答案',
    forgot: '忘记',
    remember: '记住',
    sessionComplete: '学习完成！',
    reviewedCards: '已复习 {count} 张卡片',
    backToLibrary: '返回卡组库',
    exit: '退出',
    tapToSeeAnswer: '点击卡片查看答案',
  },
  common: {
    loading: '加载中...',
    error: '错误',
    success: '成功',
  },
};

export type Translations = typeof zh;
