// ============================================
// 儿童识字小报生成器 - 核心逻辑
// ============================================

// 主题词汇映射表
const themeVocabulary = {
    "超市": {
        roles: ["shōu yín yuán 收银员", "gù kè 顾客", "bǎo ān 保安"],
        items: ["píng guǒ 苹果", "niú nǎi 牛奶", "miàn bāo 面包", "tuī chē 推车", "huò jià 货架", "shōu yín tái 收银台", "shuǐ guǒ 水果", "cài 菜", "ròu 肉", "bīng xiāng 冰箱"],
        environment: ["chū kǒu 出口", "rù kǒu 入口", "dēng 灯", "qiáng 墙", "biāo jià 标价牌", "gōu zi 钩子"]
    },
    "医院": {
        roles: ["yī shēng 医生", "hù shi 护士", "bìng rén 病人", "bìng rén 病人家属"],
        items: ["tīng zhěn qì 听诊器", "yào 药", "shuǐ yi 输液", "chuáng 床", "bái dà guà 白大褂", "kǒu zhào 口罩", "wēn dù jì 温度计", "bǎn dān 板单", "yào fāng 药方", "zhěn suǒ 诊所"],
        environment: ["mén 门", "chuāng 窗", "yī yuàn 医院", "hào pái 号牌", "zuò yi 座椅", "lóu tī 楼梯"]
    },
    "公园": {
        roles: ["péng you 朋友", "bà ba 爸爸", "mā ma 妈妈", "yé ye 爷爷", "nǎi nai 奶奶", "hái zi 孩子"],
        items: ["qiū qiān 秋千", "huá tī 滑梯", "cháng yǐ 长椅", "huā 画", "cǎo 草", "shù 树", "pēn quán 喷泉", "xiǎo lù 小路", "shā kēng 沙坑", " pí qiú 皮球"],
        environment: ["dēng 灯", "lù 路灯", "pái 牌", "xiǎo qiáo 小桥", " hú 湖", "tíng zi 亭子"]
    },
    "学校": {
        roles: ["lǎo shī 老师", "xué sheng 学生", "xiào zhǎng 校长", "bān zhǎng 班长"],
        items: ["shū 包", "bǐ 笔", "kè běn 课本", "zhuō zi 桌子", "yǐ zi 椅子", "hēi bǎn 黑板", "fěn bǐ 粉笔", "tú shū 图书", "zuò yè 本", "dì tú 地图"],
        environment: ["jiào shì 教室", "láng 廊", "cāo chǎng 操场", "guó qí 国旗", "lóu 楼", "mén 门"]
    },
    "餐厅": {
        roles: ["chú shī 厨师", "fú wù yuán 服务员", "gù kè 顾客"],
        items: ["fàn 饭", "cài 菜", "tāng 汤", "kuài zi 筷子", "wǎn 碗", "pán 盘", "bēi zi 杯子", "cān zhuō 餐桌", "cān yǐ 餐椅", "mò 菜单"],
        environment: ["mén 门", "chuāng 窗", "dēng 灯", "zhuāng shì 装饰", "huā 花", "kè tīng 客厅"]
    },
    "图书馆": {
        roles: ["guǎn lǐ yuán 管理员", "xué sheng 学生", "dú zhě 读者"],
        items: ["shū 书", "zá zhì 杂志", "bào zhǐ 报纸", "dú shū zhuō 读书桌", "yǐ zi 椅子", "shū jià 书架", "fàng dà jìng 放大镜", "bǐ 笔", "zhǐ 纸", "bìng qiān 书签"],
        environment: ["dēng 灯", "chuāng 窗", "dì tǎn 地毯", "huā 花", "pái 牌", "lóu tī 楼梯"]
    }
};

// API 配置
const API_BASE = "https://api.kie.ai/api/v1/jobs";

// DOM 元素
const elements = {
    apiKeyInput: document.getElementById("apiKey"),
    saveApiKeyBtn: document.getElementById("saveApiKey"),
    themeInput: document.getElementById("themeInput"),
    titleInput: document.getElementById("titleInput"),
    nextToStep2Btn: document.getElementById("nextToStep2"),
    backToStep1Btn: document.getElementById("backToStep1"),
    generatePromptBtn: document.getElementById("generatePrompt"),
    backToStep2Btn: document.getElementById("backToStep2"),
    generateImageBtn: document.getElementById("generateImage"),
    generatedPrompt: document.getElementById("generatedPrompt"),
    aspectRatio: document.getElementById("aspectRatio"),
    resolution: document.getElementById("resolution"),
    generationStatus: document.getElementById("generationStatus"),
    statusText: document.getElementById("statusText"),
    resultSection: document.getElementById("resultSection"),
    generatedImage: document.getElementById("generatedImage"),
    downloadLink: document.getElementById("downloadLink"),
    startOverBtn: document.getElementById("startOver")
};

// 当前状态
let currentState = {
    step: 1,
    theme: "",
    title: "",
    apiKey: ""
};

// ============================================
// 初始化
// ============================================

function init() {
    loadApiKey();
    setupEventListeners();
}

function loadApiKey() {
    const savedKey = localStorage.getItem("kie_api_key");
    if (savedKey) {
        elements.apiKeyInput.value = savedKey;
        currentState.apiKey = savedKey;
    }
}

function setupEventListeners() {
    // API Key
    elements.saveApiKeyBtn.addEventListener("click", saveApiKey);

    // 主题选择
    document.querySelectorAll(".theme-btn").forEach(btn => {
        btn.addEventListener("click", () => selectTheme(btn));
    });

    elements.themeInput.addEventListener("input", () => {
        currentState.theme = elements.themeInput.value.trim();
        updateNextButton();
    });

    // 标题输入
    elements.titleInput.addEventListener("input", () => {
        currentState.title = elements.titleInput.value.trim();
        updateGenerateButton();
    });

    // 步骤导航
    elements.nextToStep2Btn.addEventListener("click", () => goToStep(2));
    elements.backToStep1Btn.addEventListener("click", () => goToStep(1));
    elements.generatePromptBtn.addEventListener("click", generatePrompt);
    elements.backToStep2Btn.addEventListener("click", () => goToStep(2));
    elements.generateImageBtn.addEventListener("click", generateImage);

    // 重新开始
    elements.startOverBtn.addEventListener("click", startOver);
}

// ============================================
// API Key 管理
// ============================================

function saveApiKey() {
    const key = elements.apiKeyInput.value.trim();
    if (!key) {
        alert("请输入 API Key");
        return;
    }
    currentState.apiKey = key;
    localStorage.setItem("kie_api_key", key);
    alert("API Key 已保存");
}

// ============================================
// 主题选择
// ============================================

function selectTheme(btn) {
    // 移除其他选中状态
    document.querySelectorAll(".theme-btn").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");

    currentState.theme = btn.dataset.theme;
    elements.themeInput.value = currentState.theme;
    updateNextButton();
}

function updateNextButton() {
    elements.nextToStep2Btn.disabled = !currentState.theme;
}

function updateGenerateButton() {
    elements.generatePromptBtn.disabled = !currentState.title;
}

// ============================================
// 步骤导航
// ============================================

function goToStep(step) {
    currentState.step = step;

    // 更新导航
    document.querySelectorAll(".step").forEach((s, index) => {
        s.classList.toggle("active", index + 1 <= step);
    });

    // 更新内容显示
    document.querySelectorAll(".step-content").forEach((content, index) => {
        content.classList.toggle("active", index + 1 === step);
    });
}

// ============================================
// Prompt 生成
// ============================================

function generatePrompt() {
    const theme = currentState.theme;
    const title = currentState.title;

    // 获取词汇
    let vocabulary = themeVocabulary[theme];
    if (!vocabulary) {
        // 如果没有预设，使用通用词汇
        vocabulary = {
            roles: ["rén wù 人物"],
            items: ["wù pǐn 物品"],
            environment: ["huán jìng 环境"]
        };
    }

    // 构建 prompt
    const prompt = generatePromptContent(theme, title, vocabulary);

    elements.generatedPrompt.value = prompt;
    goToStep(3);
}

function generatePromptContent(theme, title, vocabulary) {
    const roles = vocabulary.roles.join(", ");
    const items = vocabulary.items.join(", ");
    const environment = vocabulary.environment.join(", ");

    return `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单（Generated Content）

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${roles}

**2. 常见物品/工具：**
${items}

**3. 环境与装饰：**
${environment}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;
}

// ============================================
// 图片生成
// ============================================

async function generateImage() {
    // 检查 API Key
    if (!currentState.apiKey) {
        alert("请先设置 API Key");
        return;
    }

    const prompt = elements.generatedPrompt.value.trim();
    if (!prompt) {
        alert("请先生成提示词");
        return;
    }

    const aspectRatio = elements.aspectRatio.value;
    const resolution = elements.resolution.value;

    // 显示加载状态
    elements.generationStatus.style.display = "block";
    elements.resultSection.style.display = "none";
    elements.statusText.textContent = "正在创建任务...";
    elements.generateImageBtn.disabled = true;

    try {
        // 1. 创建任务
        const taskId = await createTask(prompt, aspectRatio, resolution);
        elements.statusText.textContent = "任务已创建，等待生成...";

        // 2. 轮询状态
        const result = await pollTaskStatus(taskId);

        // 3. 显示结果
        showResult(result);
    } catch (error) {
        alert("生成失败: " + error.message);
        elements.generationStatus.style.display = "none";
    } finally {
        elements.generateImageBtn.disabled = false;
    }
}

async function createTask(prompt, aspectRatio, resolution) {
    const response = await fetch(`${API_BASE}/createTask`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${currentState.apiKey}`
        },
        body: JSON.stringify({
            model: "nano-banana-pro",
            input: {
                prompt: prompt,
                image_input: [],
                aspect_ratio: aspectRatio,
                resolution: resolution,
                output_format: "png"
            }
        })
    });

    const data = await response.json();

    if (data.code !== 200) {
        throw new Error(data.msg || "创建任务失败");
    }

    return data.data.taskId;
}

async function pollTaskStatus(taskId) {
    const maxAttempts = 60; // 最多等待 60 次
    const interval = 2000; // 每 2 秒检查一次

    for (let i = 0; i < maxAttempts; i++) {
        await sleep(interval);

        const response = await fetch(`${API_BASE}/recordInfo?taskId=${taskId}`, {
            headers: {
                "Authorization": `Bearer ${currentState.apiKey}`
            }
        });

        const data = await response.json();

        if (data.code !== 200) {
            throw new Error(data.msg || "查询任务失败");
        }

        const state = data.data.state;

        if (state === "success") {
            const resultJson = JSON.parse(data.data.resultJson);
            return resultJson.resultUrls[0];
        } else if (state === "fail") {
            throw new Error(data.data.failMsg || "生成失败");
        } else {
            elements.statusText.textContent = `生成中... (${i + 1}/${maxAttempts})`;
        }
    }

    throw new Error("等待超时，请稍后重试");
}

function showResult(imageUrl) {
    elements.generationStatus.style.display = "none";
    elements.resultSection.style.display = "block";
    elements.generatedImage.src = imageUrl;
    elements.downloadLink.href = imageUrl;
    elements.downloadLink.download = `识字小报_${currentState.theme}.png`;
}

// ============================================
// 工具函数
// ============================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function startOver() {
    currentState = {
        step: 1,
        theme: "",
        title: "",
        apiKey: currentState.apiKey
    };

    elements.themeInput.value = "";
    elements.titleInput.value = "";
    elements.generatedPrompt.value = "";
    elements.resultSection.style.display = "none";
    elements.generationStatus.style.display = "none";

    document.querySelectorAll(".theme-btn").forEach(b => b.classList.remove("selected"));
    updateNextButton();

    goToStep(1);
}

// 启动
init();
