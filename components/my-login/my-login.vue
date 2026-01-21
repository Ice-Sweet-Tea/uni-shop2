<template>
  <view class="login-container">
    <!-- 提示登录的图标 -->
    <uni-icons type="contact-filled" size="100" color="#AFAFAF"></uni-icons>
    <!-- 登录按钮 -->
    <button type="primary" class="btn-login" open-type="getUserInfo" @getuserinfo="getUserInfo">一键登录</button>
    <!-- 登录提示 -->
    <view class="tips-text">登录后尽享更多权益</view>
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

      };
    },
    computed: {
      ...mapState('m_user', ['redirectInfo'])
    },
    methods: {
      ...mapMutations('m_user', ['updateUserInfo', 'updateToken', 'updateRedirectInfo']),

      // 用户授权之后，获取用户的基本信息
      async getUserInfo(e) {
        console.log('授权结果:', e);

        // 判断是否授权成功
        if (e.detail.errMsg === 'getUserInfo:fail auth deny') {
          return uni.$showMsg('您取消了授权！')
        }

        console.log('用户信息:', e.detail.userInfo);

        // 保存用户信息到vuex
        this.updateUserInfo(e.detail.userInfo)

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
    // 登录盒子的样式
    height: 750rpx;
    background-color: #F8F8F8;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    overflow: hidden;

    &::after {
      content: ' ';
      display: block;
      width: 100%;
      height: 40px;
      background-color: white;
      position: absolute;
      bottom: 0;
      left: 0;
      border-radius: 100%;
      transform: translateY(50%);
    }

    .btn-login {
      width: 90%;
      border-radius: 100px;
      margin: 15px 0;
      background-color: #C00000;
    }

    .tips-text {
      font-size: 12px;
      color: gray;
    }
  }
</style>