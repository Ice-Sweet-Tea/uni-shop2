// #ifndef VUE3
import Vue from 'vue'
import App from './App'
import store from '@/store/store.js'
// 导入网络请求的包
import {
  $http
} from '@escook/request-miniprogram'

uni.$http = $http

// 请求的根路径
$http.baseUrl = 'https://api-hmugo-web.itheima.net/'

// 请求拦截器
$http.beforeRequest = function (options) {
  uni.showLoading({
    title: '数据加载中...'
  })

  // 调试信息
  console.log('🔧 === 请求拦截器开始 ===')
  console.log('请求URL:', options.url)
  console.log('完整URL:', $http.baseUrl + options.url)
  console.log('Vuex state:', store.state)
  console.log('m_user模块:', store.state.m_user)
  console.log('当前token:', store.state.m_user ? store.state.m_user.token : 'undefined')

  // 判断请求的是否为有权限的 API 接口
  // 注意：使用 includes 更可靠，并且检查 URL 是否包含 'my/'
  if (options.url.includes('my/')) {
    console.log('✅ 检测到需要认证的接口，添加token')

    // 获取 token - 确保路径正确
    const token = store.state.m_user ? store.state.m_user.token : ''
    console.log('使用的token:', token)

    if (!token) {
      console.warn('⚠️ token为空！可能导致401错误')
    }

    // 为请求头添加身份认证字段（修正错别字：神父 → 身份）
    // 保留原有的 header，只添加 Authorization
    options.header = {
      ...options.header, // 保留原有的 header
      Authorization: token || '',
    }

    console.log('设置后的请求头:', options.header)
  } else {
    console.log('❌ 不是需要认证的接口，跳过添加token')
  }

  console.log('🔧 === 请求拦截器结束 ===')
}

// 响应拦截器
$http.afterRequest = function () {
  uni.hideLoading()
}

// 封装的展示消息提示的方法
uni.$showMsg = function (title = '数据加载失败!', duration = 1500) {
  uni.showToast({
    title,
    duration,
    icon: 'none'
  })
}

Vue.config.productionTip = false

App.mpType = 'app'

const app = new Vue({
  ...App,
  store
})
app.$mount()
// #endif

// #ifdef VUE3
import {
  createSSRApp
} from 'vue' 
import App from './App.vue'
export function createApp() {
  const app = createSSRApp(App)
  return {
    app
  }
}
// #endif