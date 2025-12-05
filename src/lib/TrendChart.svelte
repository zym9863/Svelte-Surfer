<script lang="ts">
  import { dataStore } from './stores/DataStore';

  interface HistoryItem {
    timestamp: number;
    average: number;
  }

  // 组件属性
  export let width: number = 800;
  export let height: number = 300;
  export let margin: { top: number; right: number; bottom: number; left: number } = {
    top: 20,
    right: 20,
    bottom: 30,
    left: 50
  };

  // 计算实际绘图区域的尺寸
  $: chartWidth = width - margin.left - margin.right;
  $: chartHeight = height - margin.top - margin.bottom;

  // 响应式宽度 - 监听窗口大小变化
  import { onMount, onDestroy } from 'svelte';

  let resizeObserver: ResizeObserver | null = null;

  onMount(() => {
    const container = document.getElementById('trend-chart-container');
    if (container) {
      resizeObserver = new ResizeObserver(entries => {
        for (let entry of entries) {
          width = entry.contentRect.width;
        }
      });

      resizeObserver.observe(container);
    }
  });

  onDestroy(() => {
    if (resizeObserver) {
      resizeObserver.disconnect();
    }
  });

  // 计算数据点的坐标
  function calculatePoints(history: HistoryItem[]) {
    if (history.length === 0) return '';

    // 找到最大值和最小值，用于归一化数据
    const values = history.map(item => item.average);
    const maxValue = Math.max(...values);
    const minValue = Math.min(...values);

    // 如果所有值都相同，设置一个默认范围
    const valueRange = maxValue === minValue ? 1 : maxValue - minValue;

    // 计算每个数据点的坐标
    const points = history.map((item, index) => {
      // X轴：从右到左绘制（最新数据在右侧）
      const x = margin.left + chartWidth - (index / (history.length - 1 || 1)) * chartWidth;

      // Y轴：归一化数据值到图表高度
      const normalizedValue = (item.average - minValue) / valueRange;
      const y = margin.top + chartHeight - normalizedValue * chartHeight;

      return `${x},${y}`;
    });

    return points.join(' ');
  }

  // 获取订阅的历史数据
  let history: HistoryItem[] = [];
  const unsubscribe = dataStore.subscribe(state => {
    history = state.history;
  });

  onDestroy(() => {
    unsubscribe();
  });
</script>

<div id="trend-chart-container" style="width: 100%;">
  <svg {width} {height} viewBox="0 0 {width} {height}">
    <!-- 定义渐变和动画 -->
    <defs>
      <!-- 折线渐变 -->
      <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" style="stop-color:#4f46e5;stop-opacity:1" />
        <stop offset="100%" style="stop-color:#06b6d4;stop-opacity:1" />
      </linearGradient>

      <!-- 填充区域渐变 -->
      <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" style="stop-color:#4f46e5;stop-opacity:0.3" />
        <stop offset="100%" style="stop-color:#06b6d4;stop-opacity:0.05" />
      </linearGradient>
    </defs>

    <!-- Y轴网格线 -->
    {#if history.length > 0}
      {#each Array.from({ length: 5 }) as _, i}
        <line
          x1={margin.left}
          y1={margin.top + (chartHeight / 4) * i}
          x2={margin.left + chartWidth}
          y2={margin.top + (chartHeight / 4) * i}
          stroke="#e5e7eb"
          stroke-width="1"
          stroke-dasharray="4 4"
        />
      {/each}
    {/if}

    <!-- 绘制填充区域 -->
    {#if history.length > 1}
      <path
        d={`M ${calculatePoints(history)} L ${margin.left + chartWidth},${margin.top + chartHeight} L ${margin.left},${margin.top + chartHeight} Z`}
        fill="url(#areaGradient)"
        opacity="0.5"
      />
    {/if}

    <!-- 绘制折线 -->
    {#if history.length > 1}
      <polyline
        points={calculatePoints(history)}
        stroke="url(#lineGradient)"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    {/if}

    <!-- X轴标签 -->
    <text
      x={margin.left + chartWidth / 2}
      y={height - 10}
      text-anchor="middle"
      font-size="12"
      fill="#6b7280"
    >
      时间
    </text>

    <!-- Y轴标签 -->
    <g transform={`rotate(-90 ${margin.left / 2} ${height / 2})`}>
      <text
        x={margin.left / 2}
        y={height / 2}
        text-anchor="middle"
        font-size="12"
        fill="#6b7280"
      >
        平均值
      </text>
    </g>
  </svg>
</div>

<style>
  /* 入场动画 */
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .fadeIn {
    animation: fadeIn 0.5s ease-in;
  }
</style>
