import { select, input, confirm } from '@inquirer/prompts';
import os from 'node:os';
import { NpmPackage } from '@chs-npm/utils';
import path from 'node:path';
import ora from 'ora';
import fsc from 'fs-extra';

async function create() {
    const projectTemplate = await select({
        message: '请选择项目模板',
        choices: [{
            name: 'react 项目',
            value: '@chs-npm/template-react',
        }, {
            name: 'vue 项目',
            value: '@chs-npm/template-vue',
        }],
    })

    let projectName = '';
    while (!projectName) {
        projectName = await input({
            message: '请输入项目名称',
        })
    }    // return;
    const targetPath = path.join(process.cwd(), projectName);
    if (fsc.existsSync(targetPath)) {
        const empty = await confirm({ message: '该目录不为空，是否清空'});
        if (empty) {
            fsc.emptyDirSync(targetPath);
        } else {
            process.exit(0);
        }
    }
    const pkg = new NpmPackage({
        name: projectTemplate,
        targetPath: path.join(os.homedir(), '.chs-npm-template'),
    });
    if (!await pkg.exists()) {
        console.log('@不存在模板，开始下载');
        const spinner = ora('下载模版中...').start();
        await pkg.install();
        const templatePath = path.join(pkg.npmFilePath, 'template');

        fsc.copySync(templatePath, targetPath);
        await sleep(1000);
        spinner.stop();
    } else {
        console.log('@存在模板，开始更新');
        const spinner = ora('更新模版中...').start();
        await pkg.update();
        const templatePath = path.join(pkg.npmFilePath, 'template');

        fsc.copySync(templatePath, targetPath);
        await sleep(1000);
        spinner.stop();
    }
}

function sleep(timeout: number) {
    return new Promise((resolve => {
        setTimeout(resolve, timeout);
    }));
}

create();

export default create;
