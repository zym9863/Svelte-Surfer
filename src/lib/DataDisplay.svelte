<script lang="ts">
  import { dataStore } from './stores/DataStore';
  import { onMount, onDestroy } from 'svelte';

  let loading: boolean;
  let error: string | null;
  let data: any[];
  let lastUpdated: string;
  let isPollingActive: boolean = false;
  let pollingInterval: number = 5000; // 默认5秒轮询间隔

  // 订阅数据流变化
  dataStore.subscribe(state => {
    loading = state.loading;
    error = state.error;
    data = state.data;
    lastUpdated = new Date(state.lastUpdated).toLocaleString();
  });

  // 组件挂载时开始获取数据
  onMount(() => {
    dataStore.fetchData();
  });

  // 组件销毁时停止轮询
  onDestroy(() => {
    if (isPollingActive) {
      dataStore.stopPolling();
    }
  });

  // 手动刷新数据
  function refreshData() {
    dataStore.fetchData();
  }

  // 清除错误信息
  function clearError() {
    dataStore.clearError();
  }

  // 切换自动轮询状态
  function togglePolling() {
    isPollingActive = !isPollingActive;

    if (isPollingActive) {
      dataStore.startPolling(pollingInterval);
    } else {
      dataStore.stopPolling();
    }
  }
</script>

<div class="data-display">
  <h2>实时数据流</h2>
  
  <div class="controls">
    <button on:click={refreshData} disabled={loading}>刷新数据</button>
    
    <!-- 自动轮询 Toggle 开关 -->
    <div class="toggle-container">
      <span class="toggle-label">自动轮询:</span>
      <label class="toggle-switch">
        <input type="checkbox" checked={isPollingActive} on:change={togglePolling} />
        <span class="slider"></span>
      </label>
      <span class="toggle-status">{isPollingActive ? '运行中' : '已停止'}</span>
    </div>
    
    {#if error}
      <button on:click={clearError} class="error-btn">清除错误</button>
    {/if}
  </div>

  {#if loading}
    <div class="loading">加载中...</div>
  {:else if error}
    <div class="error">{error}</div>
  {:else}
    <div class="data-container">
      {#each data as item (item.id)}
        <div class="data-item">
          <span>ID: {item.id}</span>
          <span>值: {item.value}</span>
        </div>
      {/each}
    </div>
    <div class="last-updated">最后更新: {lastUpdated}</div>
  {/if}
</div>

<style>
  .data-display {
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
    background: rgba(10, 10, 18, 0.8);
    border-radius: 16px;
    backdrop-filter: blur(10px);
    border: 1px solid rgba(79, 70, 229, 0.1);
    box-shadow: 0 8px 32px rgba(0, 247, 255, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .data-display:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 48px rgba(0, 247, 255, 0.2);
  }

  h2 {
    color: #00F7FF;
    margin-bottom: 20px;
    font-family: 'Space Mono', monospace;
    text-shadow: 0 0 8px rgba(0, 247, 255, 0.3);
  }

  .controls {
    margin-bottom: 20px;
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }

  button {
    padding: 8px 16px;
    background: linear-gradient(45deg, #4F46E5, #00F7FF);
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: 'Inter', sans-serif;
    position: relative;
    overflow: hidden;
  }

  button::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100px;
    height: 100px;
    background: radial-gradient(circle, rgba(130, 0, 255, 0.4) 0%, transparent 70%);
    transform: translate(-50%, -50%) scale(0);
    transition: transform 0.5s;
  }

  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 247, 255, 0.3);
  }

  button:hover::after {
    transform: translate(-50%, -50%) scale(3);
  }

  button:disabled {
    background: #1a1a2e;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }

  .error-btn {
    background: linear-gradient(45deg, #6C00FF, #FF0080);
  }

  /* Toggle 开关样式 */
  .toggle-container {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    background: rgba(79, 70, 229, 0.05);
    border-radius: 8px;
    border: 1px solid rgba(0, 247, 255, 0.1);
  }

  .toggle-label {
    color: #00F7FF;
    font-size: 0.9em;
    font-family: 'Inter', sans-serif;
  }

  .toggle-status {
    color: rgba(0, 247, 255, 0.6);
    font-size: 0.85em;
    font-family: 'JetBrains Mono', monospace;
  }

  .toggle-switch {
    position: relative;
    display: inline-block;
    width: 44px;
    height: 24px;
  }

  .toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #374151;
    transition: .4s;
    border-radius: 24px;
  }

  .slider:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: .4s;
    border-radius: 50%;
  }

  input:checked + .slider {
    background: linear-gradient(45deg, #4F46E5, #00F7FF);
  }

  input:checked + .slider:before {
    transform: translateX(20px);
  }

  .loading {
    text-align: center;
    color: #00F7FF;
    padding: 20px;
    font-family: 'JetBrains Mono', monospace;
    animation: pulse 1.5s infinite;
  }

  @keyframes pulse {
    0% { opacity: 0.6; }
    50% { opacity: 1; }
    100% { opacity: 0.6; }
  }

  .error {
    color: #FF0080;
    padding: 15px;
    background: rgba(255, 0, 128, 0.1);
    border-radius: 8px;
    margin-bottom: 15px;
    font-family: 'IBM Plex Sans', sans-serif;
    border: 1px solid rgba(255, 0, 128, 0.2);
  }

  .data-container {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .data-item {
    background: rgba(79, 70, 229, 0.1);
    padding: 20px;
    border-radius: 12px;
    box-shadow: 0 4px 16px rgba(0, 247, 255, 0.1);
    display: flex;
    justify-content: space-between;
    border: 1px solid rgba(0, 247, 255, 0.1);
    transition: all 0.3s ease;
    font-family: 'JetBrains Mono', monospace;
    color: #00F7FF;
  }

  .data-item:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 8px 24px rgba(0, 247, 255, 0.2);
    background: rgba(79, 70, 229, 0.2);
  }

  .last-updated {
    margin-top: 20px;
    color: rgba(0, 247, 255, 0.6);
    font-size: 0.9em;
    text-align: right;
    font-family: 'JetBrains Mono', monospace;
  }
</style>
