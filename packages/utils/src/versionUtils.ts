import axios from 'axios';
import urlJoin from 'url-join';

function getNpmRegistry() {
    return 'https://registry.npmmirror.com';
}

async function getNpmInfo(pkgName: string) {
    const registry = getNpmRegistry();
    const url = urlJoin(registry, pkgName);
    try {
        const res = await axios.get(url);
        if (res.status === 200) {
            return res.data;
        }
    } catch (error) {
        return Promise.reject(error);
    }
}

async function getLatestVersion(packageName: string) {
    const data = await getNpmInfo(packageName);
    return data['dist-tags'].latest;
}
  
async function getVersions(packageName: string) {
    const data = await getNpmInfo(packageName);
    return  Object.keys(data.versions);
}

export {
    getNpmRegistry,
    getNpmInfo,
    getLatestVersion,
    getVersions
}