import './public-path'
import Vue from 'vue'
import App from './App.vue'
import { microUtils } from '@chs-npm/utils/browser'
import store from './store'

Vue.config.productionTip = false

const { microLifeCycleRender, microLifeCycleBootstrap, microLifeCycleUnmount } = microUtils;

let instance;
const appEname = 'template-vue2-micro';

if (!window.__POWERED_BY_QIANKUN__) {
  microLifeCycleRender({
    props: null,
    App,
    instance,
    store,
    appEname,
  });
}

export async function bootstrap() {
  microLifeCycleBootstrap({
    appEname,
  });
}

export async function mount(props) {
  microLifeCycleRender({
    props,
    App,
    instance,
    store,
    appEname,
  });
}

export async function unmount(props) {
  microLifeCycleUnmount({
    props,
    instance,
    appEname,
  });
} 