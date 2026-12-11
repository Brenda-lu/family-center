import { defineStore } from 'pinia'

const useCounterStore = defineStore('counter', {
  state: () => ({
    counter: 0
  }),
  getters: {
    doubleCount(state) {
      return state.counter * 2
    }
  },
  actions: {
    increment(newValue: number) {
      this.counter = newValue
    }
  }
})

export default useCounterStore
