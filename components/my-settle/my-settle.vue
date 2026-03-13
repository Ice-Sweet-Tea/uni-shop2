<template>
  <view class="my-settle-container">
    <!-- 全选 -->
    <label class="radio" @click="changeAllState">
      <radio color="#C00000" :checked="isFullCheck" /><text>全选</text>
    </label>
    <!-- 合计 -->
    <view class="amount-box">
      合计：<text class="amount">￥{{checkGoodsAmount}}</text>
    </view>
    <!-- 结算按钮 -->
    <view class="btn-settle" @click="settlement">结算({{checkedCount}})</view>
  </view>
</template>

<script>
  import {
    mapGetters,
    mapMutations,
    mapState
  } from 'vuex'
  export default {
    name: "my-settle",
    data() {
      return {
        // 倒计时的秒数
        seconds: 3,
        // 定时器的 Id
        timer: null
      };
    },
    computed: {
      ...mapGetters('m_cart', ['checkedCount', 'total', 'checkGoodsAmount']),
      // addstr 是详细的收货地址
      ...mapGetters('m_user', ['addstr']),
      // token 是用户登录成功之后的 token 字符串
      ...mapState('m_user', ['token']),
      ...mapState('m_cart', ['cart']),
      isFullCheck() {
        return this.total === this.checkedCount
      }
    },
    methods: {
      ...mapMutations('m_cart', ['updateAllGoodState']),
      ...mapMutations('m_user', ['updateRedirectInfo']),
      changeAllState() {
        this.updateAllGoodState(!this.isFullCheck)
      },
      settlement() {
        // 1.先判断是否勾选了要结算的商品
        if (!this.checkedCount) return uni.$showMsg('请选择要结算的商品！')
        // 2.在判断用户是否选择了收货地址
        if (!this.addstr) return uni.$showMsg('请选择收货地址！')
        // 3.最后判断用户是否登录了
        if (!this.token) return this.delayNavigate()

        this.payOrder()
      },
      async payOrder() {
        // 显示加载提示
        uni.showLoading({
          title: '正在创建订单...',
          mask: true
        })
        
        // 调试信息：检查当前状态
        console.log('🔧 === 订单创建调试信息 ===')
        console.log('当前token:', this.token)
        console.log('收货地址:', this.addstr)
        console.log('购物车商品数量:', this.cart.length)
        console.log('已勾选商品数量:', this.checkedCount)
        console.log('已勾选商品:', this.cart.filter(x => x.goods_state))
        
        // 1. 创建订单
        // 1.1 组织订单的信息对象
        const orderInfo = {
          // 开发期间，注释掉真实的订单价格，
          // order_price: this.checkedGoodsAmount,
          // 写死订单总价为 1 分钱
          order_price: 0.01,
          consignee_addr: this.addstr,
          goods: this.cart.filter(x => x.goods_state).map(x => ({
            goods_id: x.goods_id,
            goods_number: x.goods_count,
            goods_price: x.goods_price
          }))
        }
        
        console.log('订单信息对象:', orderInfo)
        
        // 1.2 发起请求创建订单
        try {
          const {
            data: res
          } = await uni.$http.post('api/public/v1/my/orders/create', orderInfo)
          
          console.log('服务器响应:', res)
          
          if (res.meta.status !== 200) {
            console.error('创建订单失败，状态码:', res.meta.status)
            console.error('错误信息:', res.meta.msg)
            uni.hideLoading()
            return uni.$showMsg('创建订单失败：' + (res.meta.msg || '未知错误'))
          }
          // 1.3 得到服务器响应的"订单编号"
          const orderNumber = res.message.order_number
          console.log('订单创建成功，订单号:', orderNumber);
          
          // 2. 订单预支付
          // 2.1 发起请求获取订单的支付信息
          uni.showLoading({
            title: '正在准备支付...',
            mask: true
          })
          
          const { data: res2 } = await uni.$http.post('api/public/v1/my/orders/req_unifiedorder', { order_number: orderNumber })
          
          console.log('预支付响应:', res2)
          
          // 2.2 预付订单生成失败
          if (res2.meta.status !== 200) {
            console.error('预付订单生成失败，状态码:', res2.meta.status)
            uni.hideLoading()
            return uni.$showMsg('预付订单生成失败！')
          }
          
          // 2.3 得到订单支付相关的必要参数
          const payInfo = res2.message.pay
          console.log('支付参数:', payInfo)
          
          // 3. 发起微信支付
          // 3.1 调用 uni.requestPayment() 发起微信支付
          uni.hideLoading()
          const [err, succ] = await uni.requestPayment(payInfo)
          
          // 3.2 未完成支付
          if (err) {
            console.error('支付失败:', err)
            return uni.$showMsg('订单未支付！')
          }
          
          // 3.3 完成了支付，进一步查询支付的结果
          uni.showLoading({
            title: '正在查询支付结果...',
            mask: true
          })
          
          const { data: res3 } = await uni.$http.post('api/public/v1/my/orders/chkOrder', { order_number: orderNumber })
          
          console.log('支付结果查询:', res3)
          
          // 3.4 检测到订单未支付
          if (res3.meta.status !== 200) {
            console.error('订单未支付，状态码:', res3.meta.status)
            uni.hideLoading()
            return uni.$showMsg('订单未支付！')
          }
          
          // 3.5 检测到订单支付完成
          uni.hideLoading()
          uni.showToast({
            title: '支付完成！',
            icon: 'success'
          })
          
          console.log('🎉 微信支付流程完成！')
          
        } catch (error) {
          console.error('请求异常:', error)
          uni.hideLoading()
          uni.$showMsg('网络请求异常，请重试！')
        }
      },
      // 延时导航到 my 页面
      delayNavigate() {
        this.seconds = 3
        this.showTips(this.seconds)

        this.timer = setInterval(() => {
          this.seconds--
          if (this.seconds <= 0) {
            clearInterval(this.timer)

            uni.switchTab({
              url: '/pages/my/my',
              success: () => {
                this.updateRedirectInfo({
                  openType: 'switchTab',
                  from: '/pages/cart/cart'
                })
              }
            })
            return this.seconds = 3
          }

          this.showTips(this.seconds)
        }, 1000)
      },
      // 展示倒计时的提示消息
      showTips(n) {
        uni.showToast({
          icon: 'none',
          title: '请登录后再结算！' +
            n + '秒之后自动跳转登录页面',
          mask: true,
          duration: 1500
        })
      },
    }
  }
</script>

<style lang="scss">
  .my-settle-container {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 50px;
    background-color: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    padding-left: 5px;
  }

  .radio {
    display: flex;
    align-items: center;
  }

  .amount-box {
    .amount {
      color: #C00000;
      font-weight: bold;
    }
  }

  .btn-settle {
    background-color: #C00000;
    height: 50px;
    color: white;
    line-height: 50px;
    padding: 0 10px;
    min-width: 100px;
    text-align: center;
  }
</style>