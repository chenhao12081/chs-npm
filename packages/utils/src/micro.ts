import Vue, { VueConstructor } from 'vue';

export interface LifeCycleParameter {
    appEname: string;
    props?: Record<string, any>;
    instance?: Vue | null;
}

export interface RenderParameter {
    props: Record<string, any>;
    App: VueConstructor<Vue>;
    instance: Vue;
    store: any;
}

export interface MicroMessage {
    source: string;
    data: any;
}

function microLifeCycleBootstrap({
    appEname
}: LifeCycleParameter) {
    console.log(`[vue] ${appEname} bootstraped`);
}

function microLifeCycleUnmount({
    props,
    instance,
    appEname,
}: LifeCycleParameter) {
    console.log(`[vue] ${appEname} unmount`);
    props?.offGlobalStateChange && props.offGlobalStateChange();
    if (instance) {
        instance.$destroy();
        instance.$el.innerHTML = '';
        instance = null;
    }
}

function microLifeCycleMount({
    appEname,
}: LifeCycleParameter) {
    console.log(`[vue] ${appEname} mount`);
}

function microLifeCycleRender({
    props,
    App,
    instance,
    store,
}: RenderParameter) {
    instance = new (Vue as any)({
        store,
        render: (h: any) => h(App),
    });
    const container = props?.container;
    instance.$mount(container ? container.querySelector('#app') : '#app');
    const { microProps } = props;
    if (microProps) {
        const { getData, setData } = (instance as any).$children[0];
        microProps.getData = getData;
        microProps.setData = setData;
    }
    // 将 qiankun 的通信方法挂载到 store 上
    if (props.onGlobalStateChange && props.setGlobalState) {
        store.$qiankunActions = {
            onGlobalStateChange: props.onGlobalStateChange,
            setGlobalState: props.setGlobalState,
        };

        // 监听全局状态变化，并同步到 Vuex
        props.onGlobalStateChange((state: MicroMessage, prev: MicroMessage) => {
            console.log('qiankun 全局状态变更:', state, '前一个状态:', prev);
            // 将全局状态同步到 Vuex
            store.commit('UPDATE_GLOBAL_STATE', state);
        });
    }
}

export {
    microLifeCycleBootstrap,
    microLifeCycleUnmount,
    microLifeCycleMount,
    microLifeCycleRender,
}
