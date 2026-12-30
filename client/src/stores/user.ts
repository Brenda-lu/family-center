import { defineStore } from 'pinia'
import type { IUserInfo, IFamilyInfo } from './user.d'
import { api_getFamilyById } from '@/service/auth'

interface IUserState {
  userInfo: IUserInfo | null
  familyInfo: IFamilyInfo | null
}
export const useUserStore = defineStore('user', {
  state: (): IUserState => ({
    userInfo: uni.getStorageSync('userInfo'),
    familyInfo: uni.getStorageSync('familyInfo')
  }),
  getters: {
    token: (state): string => state.userInfo?.token ?? '',
    isLogin: (state): boolean => !!state.userInfo?.token
  },
  actions: {
    setUserInfo(info: IUserInfo) {
      this.userInfo = info
      uni.setStorageSync('userInfo', info)

      if (info.token) uni.setStorageSync('token', info.token)
    },
    clearUserInfo() {
      this.userInfo = null
      uni.removeStorageSync('userInfo')
      uni.removeStorageSync('token')
    },

    getUserAction() {
      return new Promise(async (resolve) => {
        const { id } = this.userInfo ?? {}
        if (id) {
          const res = await api_getFamilyById({ id })
          uni.setStorageSync('familyInfo', res)
          resolve(res)
        } else {
          throw new Error('无法获取userId')
        }
      })
    }
  }
})
