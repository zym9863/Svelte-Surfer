import { writable } from 'svelte/store';

interface HistoryItem {
  timestamp: number;
  average: number;
}

interface DataState {
  loading: boolean;
  error: string | null;
  data: any[];
  lastUpdated: number;
  history: HistoryItem[];
}

class DataStore {
  private store = writable<DataState>({
    loading: false,
    error: null,
    data: [],
    lastUpdated: Date.now(),
    history: []
  });

  private pollingInterval: number | null = null;

  subscribe = this.store.subscribe;

  /**
   * 计算数据平均值并更新历史记录
   */
  private updateHistory(newData: any[]) {
    const values = newData.map(item => item.value).filter(val => typeof val === 'number');
    const average = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;

    this.store.update(state => {
      const newHistory = [
        { timestamp: Date.now(), average },
        ...state.history
      ].slice(0, 20); // 只保留最近20条记录

      return { ...state, history: newHistory };
    });
  }

  /**
   * 更新数据并记录历史
   */
  async updateData(newData: any[]) {
    this.updateHistory(newData);

    this.store.update(state => ({
      ...state,
      loading: false,
      error: null,
      data: newData,
      lastUpdated: Date.now()
    }));
  }

  /**
   * 手动刷新数据
   */
  async fetchData() {
    this.store.update(state => ({ ...state, loading: true, error: null }));
    try {
      // 模拟异步数据获取
      const response = await new Promise(resolve =>
        setTimeout(() => resolve([{ id: 1, value: Math.random() }]), 500)
      );
      this.updateData(response as any[]);
    } catch (error) {
      this.store.update(state => ({
        ...state,
        loading: false,
        error: error instanceof Error ? error.message : '未知错误'
      }));
    }
  }

  /**
   * 开始自动轮询数据
   * @param interval 轮询间隔时间（毫秒），默认5000毫秒
   */
  startPolling(interval: number = 5000) {
    // 如果已经在轮询，先停止
    this.stopPolling();

    // 立即执行一次数据刷新
    this.fetchData();

    // 设置轮询定时器
    this.pollingInterval = window.setInterval(() => {
      this.fetchData();
    }, interval);
  }

  /**
   * 停止自动轮询数据
   */
  stopPolling() {
    if (this.pollingInterval !== null) {
      window.clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  /**
   * 清除错误状态
   */
  clearError() {
    this.store.update(state => ({ ...state, error: null }));
  }
}

export const dataStore = new DataStore();
