import { select, input, confirm } from '@inquirer/prompts';
import os from 'node:os';
import { NpmPackage } from '@chs-npm/utils';
import path from 'node:path';
import ora from 'ora';
import fsc from 'fs-extra';
import { glob } from 'glob';
import ejs from 'ejs';

async function create() {
    const projectTemplate = await select({
        message: '请选择项目模板',
        choices: [{
            name: 'react 项目',
            value: '@chs-npm/template-react',
        }, {
            name: 'vue 项目',
            value: '@chs-npm/template-vue',
        }, {
            name: 'vue2 微应用模板',
            value: '@chs-npm/template-vue2-micro',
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
        await sleep(1000);
        spinner.stop();
    } else {
        console.log('@存在模板，开始更新');
        const spinner = ora('更新模版中...').start();
        await pkg.update();
        await sleep(1000);
        spinner.stop();
    }
    const spinner = ora('创建项目中...').start();
    await sleep(1000);
    const templatePath = path.join(pkg.npmFilePath, 'template');
    fsc.copySync(templatePath, targetPath);
    spinner.stop();

    const renderData: Record<string, any> = { projectName };
    const deleteFiles: string[] = [];

    const questionConfigPath = path.join(pkg.npmFilePath, 'questions.json');
    if(fsc.existsSync(questionConfigPath)) {
        const config = fsc.readJSONSync(questionConfigPath);
        
        for (let key in config) {
            const res = await confirm({ message: '是否启用 ' + key});
            renderData[key] = res;

            if (!res) {
                deleteFiles.push(...config[key].files)
            }
        }
    }

    const files = await glob('**', {
        cwd: targetPath,
        nodir: true,
        ignore: 'node_modules/**'
    })
    
    for (let i = 0; i< files.length; i++) {
        const filePath = path.join(targetPath, files[i]);
        const renderResult = await ejs.renderFile(filePath, renderData)

        fsc.writeFileSync(filePath, renderResult);
    }

    deleteFiles.forEach(item => {
        fsc.removeSync(path.join(targetPath, item));
    })
    
    console.log(`项目创建成功： ${targetPath}`)
}

function sleep(timeout: number) {
    return new Promise((resolve => {
        setTimeout(resolve, timeout);
    }));
}

// create();

export default create;
