<template>
  <view class="login-container">
    <!-- 中间悬浮登录卡片 -->
    <view class="login-card">
      <!-- 头像 -->
      <view class="avatar-section">
        <image :src="avatarUrl || 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'" class="avatar-preview"></image>
        <button type="default" class="btn-avatar" open-type="chooseAvatar" @chooseavatar="onChooseAvatar">选择头像</button>
      </view>
      
      <!-- 昵称输入框 -->
      <view class="nickname-section">
        <input type="nickname" class="input-nickname" placeholder="请输入昵称" v-model="nickname" />
      </view>
      
      <!-- 微信登录按钮 -->
      <button type="default" class="btn-wechat-login" @click="login">微信登录</button>
    </view>
    
    <!-- 底部协议 -->
    <view class="agreement-section">
      <text class="agreement-text">登录即表示同意</text>
      <text class="agreement-link">《用户协议》</text>
      <text class="agreement-text">和</text>
      <text class="agreement-link">《隐私政策》</text>
    </view>
  </view>
</template>

<script>
  import {
    mapMutations,
    mapState
  } from 'vuex'
  export default {
    name: "my-login",
    data() {
      return {
        avatarUrl: '',
        nickname: ''
      };
    },
    computed: {
      ...mapState('m_user', ['redirectInfo'])
    },
    methods: {
      ...mapMutations('m_user', ['updateUserInfo', 'updateToken', 'updateRedirectInfo']),

      // 选择头像
      onChooseAvatar(e) {
        console.log('选择头像结果:', e);
        this.avatarUrl = e.detail.avatarUrl;
      },
      
      // 昵称输入完成
      onNicknameBlur(e) {
        console.log('昵称输入结果:', e);
        this.nickname = e.detail.value;
      },
      
      // 登录
      async login() {
        // 检查是否选择了头像和填写了昵称
        if (!this.avatarUrl || !this.nickname) {
          return uni.$showMsg('请选择头像并填写昵称！')
        }
        
        // 构建用户信息对象
        const userInfo = {
          avatarUrl: this.avatarUrl,
          nickName: this.nickname
        };
        
        console.log('用户信息:', userInfo);

        // 保存用户信息到vuex
        this.updateUserInfo(userInfo)

        // 使用模拟token
        await this.getMockToken()
      },

      // 获取模拟token - 修改了token格式
      async getMockToken() {
        // 显示加载提示
        uni.showLoading({
          title: '正在登录...'
        })

        try {
          // 模拟网络请求延迟
          await new Promise(resolve => setTimeout(resolve, 800))

          // 修改点：使用后端可接受的简单token格式
          // 尝试几种常见的token格式
          const mockToken = this.generateTestToken()
          
          console.log('生成的模拟token:', mockToken)

          // 保存token到vuex
          this.updateToken(mockToken)

          uni.hideLoading()
          uni.$showMsg('登录成功！')

          // 延迟1秒后返回上一页
          setTimeout(() => {
            this.navigateBack()
          }, 1000)

        } catch (error) {
          uni.hideLoading()
          console.error('模拟登录失败:', error)
          uni.$showMsg('登录失败，请重试！')
        }
      },
      
      // 生成测试token的辅助方法
      generateTestToken() {
        // 尝试不同的token格式，解决401错误
        const tokenFormats = [
          // 格式1：简单token（最可能被接受）
          'test_token_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
          
          // 格式2：纯Bearer格式
          'Bearer test_token_123456',
          
          // 格式3：简单JWT格式（不带复杂payload）
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' + 
          'eyJ1c2VySWQiOiIxMjM0NSIsIm5hbWUiOiLnlLflj5EifQ.' +
          'test_signature_abc123',
          
          // 格式4：UUID格式
          'token_' + this.generateUUID(),
        ]
        
        // 返回第一种格式（简单token），如果不行可以手动测试其他格式
        return tokenFormats[0]
      },
      
      // 生成简单UUID
      generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          const r = Math.random() * 16 | 0
          const v = c === 'x' ? r : (r & 0x3 | 0x8)
          return v.toString(16)
        })
      },
      
      // 导航返回
      navigateBack() {
        if (this.redirectInfo && this.redirectInfo.openType === 'switchTab') {
          uni.switchTab({
            url: this.redirectInfo.from,
            complete: () => {
              this.updateRedirectInfo(null)
            }
          })
        } else {
          // 默认返回上一页
          uni.navigateBack({
            delta: 1
          })
        }
      }
    }
  }
</script>

<style lang="scss">
  .login-container {
    // 登录页面的样式
    min-height: 100vh;
    background-color: #F5F5F5;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }
  
  // 中间悬浮登录卡片
  .login-card {
    width: 100%;
    max-width: 400px;
    background-color: white;
    border-radius: 20px;
    padding: 30px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 60px;
  }
  
  // 头像部分
  .avatar-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 30px;
    
    .avatar-preview {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      border: 2px solid #E0E0E0;
      margin-bottom: 15px;
    }
    
    .btn-avatar {
      width: 100%;
      max-width: 200px;
      border-radius: 25px;
      padding: 10px 20px;
      background-color: #F0F0F0;
      color: #333;
      font-size: 14px;
      border: none;
      margin-bottom: 10px;
    }
  }
  
  // 昵称输入框部分
  .nickname-section {
    width: 100%;
    margin-bottom: 30px;
    
    .input-nickname {
      width: 100%;
      height: 50px;
      border: 1px solid #E0E0E0;
      border-radius: 25px;
      padding: 0 20px;
      font-size: 14px;
      background-color: #F9F9F9;
    }
  }
  
  // 微信登录按钮
  .btn-wechat-login {
    width: 100%;
    height: 50px;
    border-radius: 25px;
    background: linear-gradient(135deg, #07C160, #00B46E);
    color: white;
    font-size: 16px;
    font-weight: bold;
    border: none;
    margin-bottom: 20px;
  }
  
  // 底部协议
  .agreement-section {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    font-size: 12px;
    color: #999;
    
    .agreement-link {
      color: #07C160;
      margin: 0 5px;
    }
  }
</style>